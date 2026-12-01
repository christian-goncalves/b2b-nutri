const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const load = name => require(path.join(process.env.GUIDE_TEST_BUILD, `guide/${name}.js`));
const { GuideService } = load('service');
const { DAY, GuideError, subject, makeToken, readToken } = load('model');
const { guideRow, guideDisplayDate, GuideSheets, GUIDE_HEADERS } = load('projection');
const { GuideRedisStore, GuideSheetStore } = load('store');

function fixture() {
  let now = Date.parse('2026-11-29T14:00:00Z');
  const data = new Map(); const locks = new Set(); const mail = []; const rows = [];
  let failSheet = false, failMail = false, failBlob = false, admin;
  const store = { exclusive: async (id, work) => {
    if (locks.has(id)) throw Object.assign(new Error('busy'), { status: 409 });
    locks.add(id);
    const session = { state: structuredClone(data.get(id) || null), admin, save: async state => { data.set(id, structuredClone(state)); session.state = state; } };
    try { return await work(session); } finally { locks.delete(id); }
  } };
  const service = new GuideService({ store, secret: 'a'.repeat(40), origin: 'http://localhost:3000', now: () => now,
    sheet: { verify: async () => {}, ensureNew: async email => { if (rows.some(row => row[1] === email)) throw new GuideError(503, 'orphaned visible row'); }, write: async state => { if (failSheet) throw new Error('timeout'); for (const request of state.requests) { const index = rows.findIndex(row => row[0] === request.id); const row = guideRow(state, request); if (index < 0) rows.push(row); else rows[index] = row; } } },
    verifyPdf: async () => { if (failBlob) throw new Error('blob down'); },
    send: async item => { mail.push(item); if (failMail) throw new Error('SMTP timeout after DATA'); },
    openPdf: async () => { if (failBlob) throw new Error('blob down'); return { stream: new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('%PDF-1.7')); c.close(); } }), size: 8 }; },
  });
  const email = 'teste@example.com';
  return { service, mail, rows, data, email, state: () => data.get(subject(email)),
    advance: ms => { now += ms; }, sheetFails: value => { failSheet = value; }, mailFails: value => { failMail = value; }, blobFails: value => { failBlob = value; },
    setAdmin: value => { admin = value; }, setState: value => { data.set(subject(email), structuredClone(value)); },
    request: key => service.request(email, key || 'request-000000000001'),
    token: kind => new URL(mail.findLast(item => item.kind === kind).url).searchParams.get('token'),
  };
}

test('two messages, proof only after confirmation, same request does not duplicate history or mail', async () => {
  const f = fixture(); await f.request();
  assert.equal(f.mail.length, 1); assert.equal(f.state().news, 'pendente'); assert.equal(f.state().confirmedAt, undefined);
  await f.request(); assert.equal(f.mail.length, 1); assert.equal(f.state().requests.length, 1);
  const token = f.token('confirmation');
  await f.service.confirm(token); await f.service.confirm(token);
  assert.equal(f.mail.length, 2); assert.equal(f.state().news, 'ativo'); assert.ok(f.state().confirmedAt);
  assert.equal(f.mail.filter(item => item.kind === 'delivery').length, 1);
  assert.equal(f.state().requests[0].delivery.status, 'aceito_smtp');
  assert.equal(JSON.stringify(f.state()).includes(token), false);
});

test('confirmation expires at 24h and altered/type-confused tokens are refused', async () => {
  const f = fixture(); await f.request(); const token = f.token('confirmation');
  await assert.rejects(f.service.confirm(token + 'x'), { status: 400 });
  await assert.rejects(f.service.download(token), { status: 400 });
  f.advance(DAY); await assert.rejects(f.service.confirm(token), { status: 410 });
  assert.equal(f.mail.length, 1); assert.equal(f.state().news, 'pendente');
});

test('permanent link stays valid, permits repeated downloads and counts completed receipts once', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const token = f.token('delivery'); const accessId = f.state().requests[0].windowId;
  for (let n = 0; n < 6; n++) await f.service.download(token, String(n + 1).padStart(32, '0'));
  await f.service.completeDownload(token, String(1).padStart(32, '0'));
  await f.service.completeDownload(token, String(1).padStart(32, '0'));
  await f.service.completeDownload(token, String(2).padStart(32, '0'));
  assert.equal(f.state().downloadReceipts.filter(item => item.completed).length, 2);
  f.advance(30 * DAY); await f.service.download(token, '7'.repeat(32));
  f.advance(61_000); await f.request('request-000000000002'); await f.service.confirm(f.token('confirmation'));
  assert.equal(f.state().accesses.length, 1); assert.equal(f.state().requests[1].windowId, accessId);
  assert.equal(f.rows.at(-1)[10], 'permanente'); assert.equal(f.rows.at(-1)[11], '2');
});

test('permanent downloads remain available and completion IDs are idempotent', async () => {
  const f = fixture(); await f.request();
  await Promise.allSettled(Array.from({ length: 12 }, () => f.service.confirm(f.token('confirmation'))));
  assert.equal(f.mail.length, 2);
  const downloads = [];
  for (let n = 0; n < 12; n++) downloads.push(await f.service.download(f.token('delivery'), String(n + 1).padStart(32, '0')));
  assert.equal(downloads.length, 12);
  for (let n = 0; n < 12; n++) await f.service.completeDownload(f.token('delivery'), String(n + 1).padStart(32, '0'));
  assert.equal(f.state().downloadReceipts.filter(item => item.completed).length, 12);
  await f.service.completeDownload(f.token('delivery'), '1'.padStart(32, '0'));
  assert.equal(f.state().downloadReceipts.filter(item => item.completed).length, 12);
});

test('legacy valid links preserve expiry and limit; expired links require new confirmation', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const state = structuredClone(f.state()); const oldId = '9'.repeat(32);
  state.accesses = undefined; state.window = { id: oldId, expiresAt: Date.parse('2026-12-06T14:00:00Z'), used: 0 };
  state.requests[0].windowId = oldId; f.setState(state);
  const old = makeToken('download', subject(f.email), oldId, 'a'.repeat(40));
  for (let n = 0; n < 3; n++) await f.service.download(old, String(n + 1).padStart(32, '0'));
  await assert.rejects(f.service.download(old), { status: 403 }); f.advance(7 * DAY);
  await assert.rejects(f.service.download(old), { status: 410 });
  await f.request('request-000000000003'); await f.service.confirm(f.token('confirmation'));
  assert.equal(f.state().window.used, 3); assert.notEqual(f.token('delivery'), old);
  await assert.rejects(f.service.download(old), { status: 410 });
});

test('revoking a permanent link invalidates the original and forwarded copies', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const link = f.token('delivery'); const state = structuredClone(f.state());
  assert.equal(state.accesses[0].id, state.requests[0].windowId);
  const row = guideRow(state); row[10] = 'revogar';
  const sheet = new GuideSheets({ readValues: async () => [row] });
  const admin = await sheet.readAdmin(state);
  assert.equal(admin.revokeAccess, true);
  assert.equal(f.state().accesses[0].id, f.state().requests[0].windowId);
  f.setAdmin(admin); await assert.rejects(f.service.download(link), { status: 410 });
  assert.ok(f.state().accesses[0].revokedAt);
  f.setAdmin(undefined);
  await assert.rejects(f.service.download(link), { status: 410 });
});

test('unsubscribe persists until a new explicit request is confirmed', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const token = new URL(f.mail[0].unsubscribe).searchParams.get('token');
  await f.service.unsubscribe(token); const changed = f.state().newsChangedAt;
  await f.service.download(f.token('delivery'));
  f.advance(61_000); await f.request('request-000000000004'); await f.service.confirm(f.token('confirmation'));
  assert.equal(f.state().news, 'ativo'); assert.notEqual(f.state().newsChangedAt, changed);
  assert.equal(f.state().requests[0].newsStatus, 'descadastrado'); assert.equal(f.state().requests[1].newsStatus, 'ativo');
});

test('uncertain persistence sends no message and blocks an automatic second append', async () => {
  const f = fixture(); f.sheetFails(true);
  await assert.rejects(f.request(), { status: 503 }); assert.equal(f.mail.length, 0);
  assert.equal(f.state().projection, 'incerto'); f.sheetFails(false);
  await assert.rejects(f.request(), { status: 503 }); assert.equal(f.mail.length, 0);
});

test('SMTP timeout is persisted as uncertain and same request does not resend', async () => {
  const f = fixture(); f.mailFails(true);
  await assert.rejects(f.request(), { status: 503 }); assert.equal(f.state().requests[0].confirmation.status, 'incerto');
  await assert.rejects(f.request(), { status: 503 }); assert.equal(f.mail.length, 1);
});

test('delivery failure preserves confirmation and repeating token does not send again', async () => {
  const f = fixture(); await f.request(); f.mailFails(true);
  await assert.rejects(f.service.confirm(f.token('confirmation')), { status: 503 });
  assert.ok(f.state().confirmedAt); assert.equal(f.state().news, 'ativo');
  await assert.rejects(f.service.confirm(f.token('confirmation')), { status: 503 }); assert.equal(f.mail.length, 2);
});

test('unavailable PDF consumes no quota', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation')); f.blobFails(true);
  await assert.rejects(f.service.download(f.token('delivery')));
  assert.equal(f.state().accesses.length, 1); assert.equal(f.state().downloadReceipts, undefined);
});

test('one minute cooldown and three requests per hour do not create rejected history entries', async () => {
  const f = fixture(); await f.request();
  await assert.rejects(f.request('request-000000000002'), { status: 429 });
  for (let n = 2; n <= 3; n++) { f.advance(61_000); await f.request(`request-00000000000${n}`); }
  f.advance(61_000); await assert.rejects(f.request('request-000000000004'), { status: 429 });
  assert.equal(f.state().requests.length, 3);
});

test('projection creates one visible row per request even when the email repeats', async () => {
  let rows = []; const updates = []; const appends = [];
  const sheet = new GuideSheets({ verifyHeaders: async (name, headers) => assert.equal(headers.length, name === 'Guia Estado' ? 4 : 12),
    readValues: async () => rows,
    updateValues: async (range, values) => { updates.push([range, values]); const index = Number(/A(\d+):L/.exec(range)[1]) - 2; rows[index] = values; },
    append: async (name, values) => { appends.push([name, values]); rows.push(values); } });
  const f = fixture(); await f.request(); await sheet.verify(); await sheet.write(f.state());
  f.advance(61_000); await f.request('request-000000000002'); await sheet.write(f.state());
  assert.equal(rows.length, 2); assert.equal(rows[0][1], f.email); assert.equal(rows[1][1], f.email);
  assert.notEqual(rows[0][0], rows[1][0]); assert.equal(rows[0][0], f.state().requests[0].id); assert.equal(rows[1][0], f.state().requests[1].id);
  assert.equal(appends.length, 2); assert.equal(updates.length, 1); assert.equal(updates[0][1].length, GUIDE_HEADERS.length);
  rows.push(rows[1]); await assert.rejects(sheet.write(f.state()), /Duplicate guide request rows/);
});

test('technical sheet keeps a canonical address state and one linked row per request', async () => {
  const f = fixture(); const technical = []; const visible = [];
  const sheet = new GuideSheets({
    readValues: async range => range.includes('Guia Estado') ? technical : visible,
    append: async (name, values) => (name === 'Guia Estado' ? technical : visible).push(values),
    updateValues: async (range, values) => {
      const rows = range.includes('Guia Estado') ? technical : visible;
      const index = Number(/A(\d+):/.exec(range)[1]) - 2;
      rows[index] = values;
    },
  });
  await f.request(); await sheet.write(f.state()); await sheet.saveState(subject(f.email), f.state());
  await f.service.confirm(f.token('confirmation'));
  await sheet.write(f.state()); await sheet.saveState(subject(f.email), f.state());
  f.advance(61_000); await f.request('request-000000000002');
  await sheet.write(f.state()); await sheet.saveState(subject(f.email), f.state());
  const person = subject(f.email);
  const result = await sheet.readState(person);
  assert.equal(visible.length, 2);
  assert.equal(technical.filter(row => row[1] === 'estado').length, 1);
  assert.equal(technical.filter(row => row[1] === 'solicitacao').length, 2);
  assert.deepEqual(technical.filter(row => row[1] === 'solicitacao').map(row => row[0]), f.state().requests.map(request => request.id));
  assert.equal(result.state.requests.length, 2);
  assert.equal(result.state.requests[0].newsStatus, 'ativo');
  assert.equal(result.state.requests[1].newsStatus, 'pendente');
});

test('legacy guide flow verifies only the visible sheet while technical state is unavailable', async () => {
  const checked = [];
  const sheet = new GuideSheets({ verifyHeaders: async name => {
    checked.push(name);
    if (name === 'Guia Estado') throw new Error('technical header missing');
  } });
  await sheet.verify();
  assert.deepEqual(checked, ['Guia Antes da Consulta']);
  await assert.rejects(sheet.verifyTechnical(), /technical header missing/);
});

test('guide sheet displays one request per row and dates in Brasília time', async () => {
  assert.equal(guideDisplayDate('2026-11-29T13:05:07.245Z'), '29/11/26 | 10:05');
  assert.equal(guideDisplayDate('2026-12-06T13:14:47.277Z'), '06/12/26 | 10:14');
  assert.equal(guideDisplayDate(''), '');
  const f = fixture(); await f.request();
  let row = guideRow(f.state());
  assert.equal(row[2], '29/11/26 | 11:00');
  assert.equal(row[4], '29/11/26 | 11:00'); assert.equal(row[5], ''); assert.equal(row[7], '29/11/26 | 11:00'); assert.equal(row[10], '');
  f.advance(61_000); await f.request('request-000000000002'); row = guideRow(f.state());
  assert.equal(row[2], '29/11/26 | 11:01');
  await f.service.confirm(f.token('confirmation')); row = guideRow(f.state());
  assert.equal(row[5], '29/11/26 | 11:01'); assert.equal(row[10], 'permanente');
});

test('visible guide controls override technical state while resend remains an explicit command', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const state = structuredClone(f.state()); const legacyId = '7'.repeat(32);
  state.accesses = undefined; state.window = { id: legacyId, expiresAt: Date.parse('2026-12-06T14:00:00Z'), used: 0 };
  state.requests[0].windowId = legacyId;
  const visible = guideRow(state);
  visible[6] = 'descadastrado'; visible[9] = 'reenviar'; visible[10] = '08/12/26 | 11:00'; visible[11] = '1';
  const technical = [[`estado:${subject(f.email)}`, 'estado', subject(f.email), JSON.stringify(state)],
    [state.requests[0].id, 'solicitacao', subject(f.email), JSON.stringify({ ...state, requests: [state.requests[0]] })]];
  const sheet = new GuideSheets({ readValues: async range => range.includes('Guia Estado') ? technical : [visible] });
  const result = await sheet.readState(subject(f.email));
  assert.equal(result.state.news, 'descadastrado');
  assert.equal(result.state.window.used, 1);
  assert.equal(guideDisplayDate(result.state.window.expiresAt), '08/12/26 | 11:00');
  assert.equal(result.admin.resendMaterial, true);
  assert.equal(result.admin.resendConfirmation, false);
});

test('sheet store keeps guide state in Sheets and uses Redis only for the lock', async () => {
  const f = fixture(); await f.request();
  const commands = []; const saved = []; let owner; let technicalVerified = false;
  const sheets = { verifyTechnical: async () => { technicalVerified = true; }, readState: async () => ({ state: structuredClone(f.state()), admin: { confirmationChanged: false, resendConfirmation: false, resendMaterial: false } }),
    saveState: async (...args) => saved.push(args) };
  const store = new GuideSheetStore({ url: 'https://fake.invalid', token: 'fake' }, sheets, async (_, init) => {
    const command = JSON.parse(init.body); commands.push(command);
    if (command[0] === 'SET') { owner = command[2]; return Response.json({ result: 'OK' }); }
    if (command[0] === 'GET') return Response.json({ result: owner });
    return Response.json({ result: 1 });
  });
  await store.exclusive(subject(f.email), async session => { assert.equal(session.state.email, f.email); await session.save(session.state); });
  assert.equal(saved.length, 1);
  assert.equal(technicalVerified, true);
  assert.equal(saved[0][0], subject(f.email));
  assert.deepEqual(commands.map(item => item[0]), ['SET', 'GET', 'EVAL']);
  assert.ok(commands.every(item => !JSON.stringify(item).includes(f.email)));
});

test('sheet source honors a manually reduced download count on the next download', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  const technical = structuredClone(f.state());
  const legacyId = '8'.repeat(32);
  technical.accesses = undefined;
  technical.window = { id: legacyId, expiresAt: Date.parse('2026-12-06T14:00:00Z'), used: 0 };
  technical.requests[0].windowId = legacyId;
  f.setState(technical);
  const visible = guideRow(technical);
  visible[11] = '1';
  let saved = structuredClone(technical);
  const stateRows = () => [[`estado:${subject(f.email)}`, 'estado', subject(f.email), JSON.stringify(saved)],
    ...saved.requests.map(request => [request.id, 'solicitacao', subject(f.email), JSON.stringify({ ...saved, requests: [request] })])];
  const sheets = new GuideSheets({
    readValues: async range => range.includes('Guia Estado') ? stateRows() : [visible],
    updateValues: async (range, values) => { if (range.includes('Guia Estado')) saved = JSON.parse(values[3]); else visible.splice(0, visible.length, ...values); },
    append: async (name, values) => { if (name === 'Guia Estado') saved = JSON.parse(values[3]); else visible.splice(0, visible.length, ...values); },
    verifyHeaders: async () => {},
  });
  let owner;
  const store = new GuideSheetStore({ url: 'https://fake.invalid', token: 'fake' }, sheets, async (_, init) => {
    const command = JSON.parse(init.body);
    if (command[0] === 'SET') { owner = command[2]; return Response.json({ result: 'OK' }); }
    if (command[0] === 'GET') return Response.json({ result: owner });
    return Response.json({ result: 1 });
  });
  const service = new GuideService({ store, sheet: sheets, secret: 'a'.repeat(40), origin: 'http://localhost:3000',
    send: async () => {}, verifyPdf: async () => {}, openPdf: async () => ({ stream: new ReadableStream({ start(c) { c.close(); } }), size: 1 }) });
  const legacyToken = makeToken('download', subject(f.email), legacyId, 'a'.repeat(40));
  await service.download(legacyToken);
  assert.equal(visible[11], '2'); assert.equal(saved.window.used, 2);
});

test('administrative confirmation and explicit resend send the material without duplicating the request', async () => {
  const f = fixture(); await f.request();
  const state = structuredClone(f.state());
  state.confirmedAt = '2026-11-29T14:01:00Z'; state.requests[0].confirmedAt = state.confirmedAt;
  f.setState(state);
  f.setAdmin({ confirmationChanged: true, resendConfirmation: false, resendMaterial: false });
  await f.request();
  assert.equal(f.mail.filter(item => item.kind === 'delivery').length, 1);
  assert.equal(f.state().requests.length, 1);
  const previousId = f.mail.at(-1).messageId;
  f.setAdmin({ confirmationChanged: false, resendConfirmation: false, resendMaterial: true });
  await f.request();
  assert.equal(f.mail.filter(item => item.kind === 'delivery').length, 2);
  assert.notEqual(f.mail.at(-1).messageId, previousId);
});

test('Redis adapter uses owner-checked atomic save and refuses an expired lease', async () => {
  let save = true; const calls = [];
  const redis = new GuideRedisStore({ url: 'https://fake.invalid', token: 'fake' }, async (_, init) => {
    const command = JSON.parse(init.body); calls.push(command);
    const result = command[0] === 'SET' ? 'OK' : command[0] === 'GET' ? null : command[1].includes("PEXPIRE") ? (save ? 1 : 0) : 1;
    return Response.json({ result });
  });
  const f = fixture(); await f.request();
  await redis.exclusive(subject(f.email), session => session.save(f.state()));
  save = false; await assert.rejects(redis.exclusive(subject(f.email), session => session.save(f.state())));
  assert.ok(calls.some(c => c[0] === 'EVAL' && c[1].includes("GET',KEYS[1]") && c[1].includes('PEXPIRE')));
});


test('loss of operational state cannot reset the row, suppression or completed download history', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  await f.service.download(f.token('delivery'), '4'.repeat(32));
  await f.service.completeDownload(f.token('delivery'), '4'.repeat(32));
  f.data.clear(); f.advance(61_000);
  await assert.rejects(f.request('request-000000000005'), { status: 503 });
  assert.equal(f.mail.length, 2); assert.equal(f.rows.at(-1)[11], '1');
});

test('an explicit guide consent activates after confirmation regardless of a legacy suppression', async () => {
  const f = fixture(); await f.request(); await f.service.confirm(f.token('confirmation'));
  assert.equal(f.state().news, 'ativo'); assert.equal(f.state().requests[0].newsStatus, 'ativo'); assert.equal(f.mail.length, 2);
});


test('missing private PDF prevents the request from being recorded or emailed', async () => {
  const f=fixture(); f.blobFails(true);
  await assert.rejects(f.request()); assert.equal(f.mail.length,0); assert.equal(f.rows.length,0); assert.equal(f.state(),undefined);
});


test('HTTP guards reject missing consent and cross-origin requests; GET never changes state', async () => {
  const oldEnv = { ...process.env }; const oldFetch = global.fetch; const calls = [];
  try {
    Object.assign(process.env, { GUIDE_ENABLED: 'true', GUIDE_ALLOWED_ORIGIN: 'https://guide.example.test', GUIDE_BLOB_PATH: 'test.pdf', GUIDE_TOKEN_SECRET: 's'.repeat(40),
      UPSTASH_REDIS_REST_URL: 'https://redis.example.invalid', UPSTASH_REDIS_REST_TOKEN: 'test', GOOGLE_SHEETS_ID: 'test', GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.test', GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: 'fake-test-key' });
    global.fetch = async (url, init) => {
      calls.push(String(url)); assert.equal(String(url), 'https://redis.example.invalid');
      return Response.json({ result: 1 });
    };
    const { capture, landing, perform, html } = load('http');
    const person=subject('test@example.com');
    const token=makeToken('confirm',person,'1'.repeat(32),process.env.GUIDE_TOKEN_SECRET);
    const preview=landing(new Request(`https://guide.example.test/guia/confirmar?token=${token}`),'confirm');
    assert.equal(preview.status,200); assert.equal(calls.length,0);
    assert.match(preview.headers.get('cache-control'),/no-store/);
    assert.equal(preview.headers.get('referrer-policy'),'origin');
    const previewHtml = await preview.text();
    assert.match(previewHtml,/method="post"/);
    assert.match(previewHtml,/requestSubmit\(\)/);
    assert.match(preview.headers.get('content-security-policy'),/script-src 'sha256-/);
    const downloadToken=makeToken('download',person,'2'.repeat(32),process.env.GUIDE_TOKEN_SECRET);
    const downloadPage=landing(new Request(`https://guide.example.test/guia/baixar?token=${downloadToken}`),'download');
    const downloadHtml=await downloadPage.text();
    assert.match(downloadHtml,/id="guide-download-status"/);
    assert.match(downloadHtml,/fetch\(location.pathname/);
    assert.match(downloadHtml,/receipt_id/);
    assert.match(downloadHtml,/baixar\/concluido/);
    assert.doesNotMatch(downloadHtml,/X-Guide-Receipt/);
    assert.match(downloadHtml,/link\.click\(\)/);
    assert.match(downloadHtml,/Baixar o E-book/);
    assert.doesNotMatch(downloadHtml,/Voltar ao início/);
    const confirmedHtml=await html('E-mail confirmado','Confira o segundo e-mail.',200,undefined,true).text();
    assert.match(confirmedHtml,/aria-label="Fechar esta aba"/);
    assert.doesNotMatch(confirmedHtml,/Voltar ao início/);
    assert.equal(calls.length,0);
    const request = (data, origin='https://guide.example.test') => new Request('https://guide.example.test/api/guia', { method:'POST', headers:{origin,'content-type':'application/json','x-real-ip':'192.0.2.20','idempotency-key':'test-request-0000001'},body:JSON.stringify(data) });
    assert.equal((await capture(request({email:'test@example.com',consentimento:true},'https://evil.example.test'))).status,403);
    assert.equal(calls.length,0);
    assert.equal((await capture(request({email:'test@example.com',consentimento:false}))).status,400);
    assert.equal((await capture(request({email:'not-an-email',consentimento:true}))).status,400);
    const invalid=new Request('https://guide.example.test/guia/confirmar',{method:'POST',headers:{origin:'https://guide.example.test','content-type':'application/x-www-form-urlencoded'},body:'token=invalid'});
    assert.equal((await perform(invalid,'confirm')).status,400);
    assert.ok(calls.every(url=>url==='https://redis.example.invalid'));
  } finally { global.fetch=oldFetch; for(const k of Object.keys(process.env)) if(!(k in oldEnv)) delete process.env[k]; Object.assign(process.env,oldEnv); }
});
