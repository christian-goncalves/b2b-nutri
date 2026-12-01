import { UpstashFormStateStore, upstashConfig } from "../forms/shared-kv";
import { createHash } from "node:crypto";
import { GuideError, readToken, type TokenKind } from "./model";
import { guideService, guideSettings } from "./runtime";

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store, max-age=0", "Referrer-Policy": "origin", "X-Robots-Tag": "noindex, nofollow, noarchive", "X-Content-Type-Options": "nosniff" };
const escape = (text: string) => text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const AUTO_SUBMIT_SCRIPT = "const form=document.getElementById('guide-action');form.hidden=true;form.requestSubmit();";
const AUTO_DOWNLOAD_SCRIPT = `const form=document.getElementById('guide-action');const status=document.getElementById('guide-download-status');const title=document.getElementById('guide-download-title');form.hidden=true;
(async()=>{
  const show=(heading,message)=>{title.textContent=heading;status.textContent=message};
  let receiptId;
  try{receiptId=Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('')}
  catch{show('Não foi possível iniciar o download','Este navegador não conseguiu preparar a confirmação de recebimento. Tente abrir o link em outro navegador.');return}
  const formData=new FormData(form);formData.append('receipt_id',receiptId);
  let response;
  try{response=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(formData),cache:'no-store'})}
  catch{show('Conexão interrompida','Não foi possível contatar o serviço. Confira a conexão e tente novamente pelo link do e-mail.');return}
  if(!response.ok){
    const messages={400:'O link não é válido. Solicite um novo acesso pelo formulário.',403:'O limite deste link antigo foi atingido. Solicite um novo acesso pelo formulário.',410:'Este link não está mais disponível. Solicite um novo acesso pelo formulário.',429:'Muitas solicitações foram feitas. Aguarde e tente novamente.',503:'O serviço está temporariamente indisponível. Tente novamente mais tarde.'};
    show('Não foi possível baixar o e-book',messages[response.status]||'O serviço retornou um erro. Tente novamente mais tarde.');return;
  }
  if(!response.headers.get('content-type')?.toLowerCase().startsWith('application/pdf')){show('Resposta inesperada','O serviço não retornou um arquivo PDF. Tente novamente mais tarde.');return}
  let blob;
  try{blob=await response.blob();const size=Number(response.headers.get('content-length'));if(size>0&&blob.size!==size)throw new Error('incomplete')}
  catch{show('Transferência interrompida','O navegador não recebeu o PDF por completo. Confira a conexão e tente novamente.');return}
  let recorded=false;
  try{const ack=await fetch('/api/guia/baixar/concluido',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:form.elements.namedItem('token').value,receiptId}),cache:'no-store'});recorded=ack.ok}catch{}
  try{const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='antes-da-consulta.pdf';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  catch{show('PDF recebido pelo navegador','Não foi possível iniciar o salvamento automaticamente. Confira os downloads do navegador.');return}
  show('Download iniciado',recorded?'O navegador recebeu o PDF completo. Confira os downloads do navegador.':'O navegador recebeu o PDF, mas não foi possível confirmar o registro. Confira os downloads do navegador.');
})();`;
const CLOSE_SCRIPT = "document.getElementById('guide-close').addEventListener('click',()=>{window.close();setTimeout(()=>{document.getElementById('guide-close-note').hidden=false},300)});";
const scriptHash = (source: string) => createHash("sha256").update(source).digest("base64");
export function html(title: string, message: string, status = 200, action?: { token: string; label: string; autoSubmit?: boolean; download?: boolean }, close = false) {
  const form = action ? `<form id="guide-action" method="post"><input type="hidden" name="token" value="${escape(action.token)}"><button type="submit">${escape(action.label)}</button></form>` : "";
  const closeControl = close ? '<button id="guide-close" class="close" type="button" aria-label="Fechar esta aba">×</button><p id="guide-close-note" hidden>Você pode fechar esta aba e voltar ao e-mail.</p>' : "";
  const scripts = `${action?.download ? `<script>${AUTO_DOWNLOAD_SCRIPT}</script>` : action?.autoSubmit ? `<script>${AUTO_SUBMIT_SCRIPT}</script>` : ""}${close ? `<script>${CLOSE_SCRIPT}</script>` : ""}`;
  const hashes = [action?.download ? `'sha256-${scriptHash(AUTO_DOWNLOAD_SCRIPT)}'` : action?.autoSubmit ? `'sha256-${scriptHash(AUTO_SUBMIT_SCRIPT)}'` : "", close ? `'sha256-${scriptHash(CLOSE_SCRIPT)}'` : ""].filter(Boolean).join(" ");
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(title)} | B2B Nutris</title><style>body{margin:0;padding:32px 20px;background:#FAF3EA;color:#252525;font:17px/1.6 Arial,sans-serif}main{position:relative;max-width:560px;margin:8vh auto;background:#fff;padding:clamp(24px,5vw,40px);border-radius:14px;overflow-wrap:anywhere}h1{color:#641D24;font:700 30px/1.2 Georgia,serif}button{border:0;border-radius:8px;padding:14px 24px;background:#641D24;color:#fff;font:700 16px Arial;cursor:pointer}button.close{position:absolute;top:12px;right:12px;padding:4px 12px;background:transparent;color:#641D24;font-size:28px;line-height:1}a{color:#641D24}a.site-link{font-weight:700;text-decoration:none}button:focus-visible,a:focus-visible{outline:3px solid #82845A;outline-offset:4px}</style></head><body><main><p>B2B Nutris</p><h1${action?.download ? ' id="guide-download-title"' : ""}>${escape(title)}</h1><p${action?.download ? ' id="guide-download-status"' : ""}>${escape(message)}</p>${closeControl}${form}${scripts}${close ? "" : '<p><a href="/">Voltar ao início</a></p>'}</main></body></html>`, {
    status, headers: { ...PRIVATE_HEADERS, "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; script-src ${hashes || "'none'"}; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'` },
  });
}
function failure(error: unknown, json = false) {
  const status = error instanceof GuideError ? error.status : 503;
  const message = error instanceof GuideError ? error.message : "O serviço está indisponível no momento. Tente novamente mais tarde.";
  return json ? Response.json({ error: message }, { status, headers: PRIVATE_HEADERS }) : html("Não foi possível continuar", message, status);
}
export function sameOrigin(request: Request) {
  const { origin } = guideSettings();
  if (request.headers.get("origin") !== origin) throw new GuideError(403, "Origem não permitida.");
}
async function boundedBody(request: Request, limit = 4096): Promise<string> {
  const reader = request.body?.getReader();
  if (!reader) throw new GuideError(400, "Solicitação inválida.");
  const chunks: Uint8Array[] = []; let length = 0;
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    length += value.length;
    if (length > limit) { await reader.cancel(); throw new GuideError(413, "Solicitação muito grande."); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
export async function capture(request: Request) {
  try {
    sameOrigin(request);
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new GuideError(415, "Conteúdo inválido.");
    const ip = process.env.NODE_ENV === "development" ? "guide-local" : request.headers.get("x-real-ip");
    if (!ip) throw new GuideError(503, "Não foi possível validar a solicitação.");
    const rate = new UpstashFormStateStore(upstashConfig());
    if (await rate.consumeRateLimit(`guide:${ip}`) > 5) throw new GuideError(429, "Limite de pedidos atingido. Tente novamente em 15 minutos.");
    let data: unknown;
    try { data = JSON.parse(await boundedBody(request)); } catch (error) { if (error instanceof GuideError) throw error; throw new GuideError(400, "Dados inválidos."); }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new GuideError(400, "Dados inválidos.");
    const { email, consentimento, website } = data as Record<string, unknown>;
    const key = request.headers.get("idempotency-key") || "";
    if (typeof email !== "string" || email.length > 254 || !/^[^\s@\u0000-\u001f\u007f]+@[^\s@\u0000-\u001f\u007f]+\.[^\s@\u0000-\u001f\u007f]+$/.test(email.trim()) || consentimento !== true || (website !== undefined && website !== "") || !/^[a-zA-Z0-9-]{16,100}$/.test(key)) throw new GuideError(400, "Informe um e-mail válido e marque a autorização.");
    await guideService().request(email.trim().toLowerCase(), key);
    return Response.json({ message: "Confira seu e-mail e siga o link para confirmar o endereço. Se não encontrar, verifique o spam." }, { status: 202, headers: PRIVATE_HEADERS });
  } catch (error) { return failure(error, true); }
}
export async function completeDownload(request: Request) {
  try {
    sameOrigin(request);
    if (!request.headers.get("content-type")?.startsWith("application/json")) throw new GuideError(415, "Conteúdo inválido.");
    let data: unknown;
    try { data = JSON.parse(await boundedBody(request, 1024)); } catch (error) { if (error instanceof GuideError) throw error; throw new GuideError(400, "Dados inválidos."); }
    if (!data || typeof data !== "object" || typeof (data as Record<string, unknown>).token !== "string" || typeof (data as Record<string, unknown>).receiptId !== "string") throw new GuideError(400, "Confirmação inválida.");
    await guideService().completeDownload((data as { token: string }).token, (data as { receiptId: string }).receiptId);
    return Response.json({ ok: true }, { headers: PRIVATE_HEADERS });
  } catch (error) { return failure(error, true); }
}
const actions = {
  confirm: { title: "Confirme seu e-mail", message: "Confirme o endereço e a autorização escolhida no formulário para receber o guia Antes da Consulta e informações da B2B Nutris.", label: "Confirmar meu e-mail" },
  download: { title: "Preparando o e-book", message: "O download deve começar automaticamente. Confira os downloads do navegador.", label: "Baixar o E-book" },
  unsubscribe: { title: "Cancelar novidades", message: "Confirme para deixar de receber novidades da B2B Nutris neste cadastro. O cancelamento não altera o acesso ao guia.", label: "Cancelar recebimento de novidades" },
};
export function landing(request: Request, kind: TokenKind) {
  try {
    const token = new URL(request.url).searchParams.get("token") || "";
    if (!readToken(token, kind, guideSettings().secret)) throw new GuideError(400, "Este link é inválido.");
    const action = actions[kind];
    return html(action.title, action.message, 200, { token, label: action.label, autoSubmit: kind !== "unsubscribe", download: kind === "download" }, kind === "download");
  } catch (error) { return failure(error); }
}
export async function perform(request: Request, kind: TokenKind) {
  try {
    sameOrigin(request);
    if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) throw new GuideError(415, "Conteúdo inválido.");
    const form = new URLSearchParams(await boundedBody(request));
    const token = form.get("token") || "";
    const service = guideService();
    if (kind === "confirm") {
      await service.confirm(token);
      return html("E-mail confirmado", "Enviamos uma segunda mensagem com o e-book. Confira sua caixa de entrada e o spam.", 200, undefined, true);
    }
    if (kind === "unsubscribe") {
      await service.unsubscribe(token);
      return html("Recebimento cancelado", "Este cadastro não receberá mais novidades. O acesso ao guia não foi alterado.");
    }
    const receiptId = form.get("receipt_id") || "";
    const file = await service.download(token, receiptId);
    return new Response(file.stream, { headers: { ...PRIVATE_HEADERS, "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="antes-da-consulta.pdf"', "Content-Length": String(file.size) } });
  } catch (error) { return failure(error); }
}
