import { GUIDE_CONSENT_VERSION } from "./consent";
import { DAY, GuideError, identifier, makeToken, readToken, subject, tokenHash, type Attempt, type GuideRequest, type GuideState, type TokenKind } from "./model";
import type { GuideSession, GuideStore } from "./store";

export interface GuideMail { kind: "confirmation" | "delivery"; email: string; url: string; unsubscribe: string; messageId: string }
export interface GuideDependencies {
  store: GuideStore;
  sheet: { verify(): Promise<void>; ensureNew(email: string): Promise<void>; write(state: GuideState): Promise<void> };
  send(mail: GuideMail): Promise<void>;
  verifyPdf(): Promise<void>;
  openPdf(): Promise<{ stream: ReadableStream<Uint8Array>; size: number }>;
  secret: string; origin: string; now?: () => number;
}

export class GuideService {
  private now: () => number;
  constructor(private deps: GuideDependencies) { this.now = deps.now || Date.now; }
  private date() { return new Date(this.now()).toISOString(); }
  private link(kind: TokenKind, person: string, id: string) {
    const path = { confirm: "confirmar", download: "baixar", unsubscribe: "descadastrar" }[kind];
    return `${this.deps.origin}/guia/${path}?token=${encodeURIComponent(makeToken(kind, person, id, this.deps.secret))}`;
  }
  private readable(state: GuideState | null): GuideState {
    if (!state) throw new GuideError(400, "Este link é inválido ou não está mais disponível.");
    if (state.projection === "writing" || state.projection === "incerto") throw new GuideError(503, "Este registro precisa de conferência antes de continuar. Escreva para contato@b2bnutris.com.");
    return state;
  }
  private async project(session: GuideSession, state: GuideState) {
    state.projection = "writing";
    await session.save(state);
    try { await this.deps.sheet.write(state); }
    catch {
      state.projection = "incerto";
      await session.save(state);
      throw new GuideError(503, "Não foi possível confirmar a atualização do registro. Escreva para contato@b2bnutris.com antes de tentar novamente.");
    }
    state.projection = "clean";
    await session.save(state);
  }
  private async attempt(session: GuideSession, state: GuideState, request: GuideRequest, kind: "confirmation" | "delivery", person: string) {
    const attempt: Attempt = kind === "confirmation" ? request.confirmation : request.delivery;
    if (attempt.status !== "pendente") return;
    attempt.status = "enviando"; attempt.at = this.date();
    attempt.messageId = `<guide-${request.id}-${kind}${kind === "delivery" && request.deliveryResends ? `-${request.deliveryResends}` : ""}@b2bnutris.com>`;
    state.projection = "dirty";
    await session.save(state);
    let failed = false;
    try {
      await this.deps.send({ kind, email: state.email, messageId: attempt.messageId,
        url: kind === "confirmation" ? this.link("confirm", person, request.id) : this.link("download", person, request.windowId!),
        unsubscribe: this.link("unsubscribe", person, request.id) });
      attempt.status = "aceito_smtp";
    } catch (error) {
      const code = typeof error === "object" && error !== null && "responseCode" in error ? Number(error.responseCode) : 0;
      attempt.status = code >= 400 && code < 600 ? "falhou" : "incerto";
      failed = true;
    }
    await session.save(state);
    await this.project(session, state);
    if (failed) throw new GuideError(503, "O pedido foi registrado, mas não foi possível confirmar o envio do e-mail. Escreva para contato@b2bnutris.com.");
  }
  private async applyAdmin(session: GuideSession, state: GuideState, person: string): Promise<void> {
    const admin = session.admin;
    if (!admin || !Object.values(admin).some(Boolean)) return;
    session.admin = { confirmationChanged: false, resendConfirmation: false, resendMaterial: false, revokeAccess: false };
    const latest = state.requests.at(-1);
    if (!latest) throw new GuideError(503, "Não há solicitação para executar a ação administrativa.");
    await this.deps.sheet.verify();
    await this.deps.verifyPdf();
    if (admin.revokeAccess) {
      const access = state.accesses?.find(item => item.id === latest.windowId);
      if (!access || access.revokedAt) throw new GuideError(503, "O link permanente não está disponível para revogação.");
      access.revokedAt = this.date();
      await this.project(session, state);
      return;
    }
    if (admin.resendConfirmation) {
      const at = this.date(); const id = identifier();
      const request: GuideRequest = { id, key: `admin-${id}`, at, version: GUIDE_CONSENT_VERSION,
        tokenHash: tokenHash(makeToken("confirm", person, id, this.deps.secret)),
        confirmation: { status: "pendente" }, delivery: { status: "pendente" },
        newsStatus: state.news, newsChangedAt: state.newsChangedAt };
      state.requests.push(request);
      await this.project(session, state);
      await this.attempt(session, state, request, "confirmation", person);
      return;
    }
    if (admin.confirmationChanged) {
      let access = state.accesses?.find(item => item.id === latest.windowId && !item.revokedAt)
        || state.accesses?.find(item => !item.revokedAt);
      if (!access) {
        access = { id: identifier(), createdAt: this.date() };
        state.accesses = [...(state.accesses || []), access];
      }
      latest.windowId = access.id;
      if (state.news === "pendente" && state.requests.at(-1)?.id === latest.id) {
        state.news = "ativo"; state.newsChangedAt = latest.confirmedAt!;
        latest.newsStatus = "ativo"; latest.newsChangedAt = latest.confirmedAt!;
      }
      latest.delivery = { status: "pendente" };
      await this.project(session, state);
      await this.attempt(session, state, latest, "delivery", person);
      return;
    }
    if (admin.resendMaterial) {
      const access = state.accesses?.find(item => item.id === latest.windowId);
      const legacy = state.window?.id === latest.windowId ? state.window : undefined;
      if (!latest.confirmedAt || !latest.windowId || access?.revokedAt || (!access && (!legacy || this.now() >= legacy.expiresAt || legacy.used >= 3))) throw new GuideError(409, "O acesso atual não permite reenviar o material.");
      latest.deliveryResends = (latest.deliveryResends || 0) + 1;
      latest.delivery = { status: "pendente" };
      await this.project(session, state);
      await this.attempt(session, state, latest, "delivery", person);
    }
  }
  async request(email: string, key: string): Promise<void> {
    const person = subject(email);
    await this.deps.store.exclusive(person, async session => {
      let state = session.state;
      if (state) { this.readable(state); await this.applyAdmin(session, state, person); }
      const previous = state?.requests.find(item => item.key === key);
      if (previous) {
        if (previous.confirmation.status !== "aceito_smtp") throw new GuideError(503, "O pedido já foi registrado e precisa de conferência do envio.");
        return;
      }
      const now = this.now();
      const requests = state?.requests || [];
      if (requests.some(item => item.confirmation.status === "enviando" || item.delivery.status === "enviando")) throw new GuideError(503, "Um envio anterior precisa de conferência antes de outro pedido.");
      if (requests.some(item => now - Date.parse(item.at) < 60_000) || requests.filter(item => now - Date.parse(item.at) < 3_600_000).length >= 3) throw new GuideError(429, "Aguarde antes de solicitar novamente. São permitidos até três pedidos por hora.");
      if (requests.length >= 100) throw new GuideError(503, "O histórico precisa de manutenção. Escreva para contato@b2bnutris.com.");
      await this.deps.sheet.verify();
      if (!state) await this.deps.sheet.ensureNew(email);
      await this.deps.verifyPdf();
      const at = this.date(); const id = identifier();
      const request: GuideRequest = { id, key, at, version: GUIDE_CONSENT_VERSION,
        tokenHash: tokenHash(makeToken("confirm", person, id, this.deps.secret)),
        confirmation: { status: "pendente" }, delivery: { status: "pendente" },
        newsStatus: "pendente", newsChangedAt: at };
      if (!state) {
        state = { schema: 1, email, requests: [], consent: { version: request.version, at }, news: "pendente", newsChangedAt: at, projection: "dirty" };
      } else {
        state.consent = { version: request.version, at };
        if (state.news !== "pendente") {
          state.news = "pendente";
          state.newsChangedAt = at;
        }
      }
      state.requests.push(request);
      await this.project(session, state);
      await this.attempt(session, state, request, "confirmation", person);
    });
  }
  async confirm(token: string): Promise<void> {
    const parsed = readToken(token, "confirm", this.deps.secret);
    if (!parsed) throw new GuideError(400, "Este link de confirmação é inválido.");
    await this.deps.store.exclusive(parsed.person, async session => {
      const state = this.readable(session.state);
      await this.applyAdmin(session, state, parsed.person);
      const request = state.requests.find(item => item.id === parsed.id && item.tokenHash === tokenHash(token));
      if (!request) throw new GuideError(400, "Este link de confirmação é inválido.");
      if (request.confirmedAt) {
        if (request.delivery.status !== "aceito_smtp") throw new GuideError(503, "O endereço já foi confirmado. O envio do material precisa de conferência; escreva para contato@b2bnutris.com.");
        return;
      }
      if (this.now() >= Date.parse(request.at) + DAY) throw new GuideError(410, "A confirmação venceu. Solicite um novo e-mail na página inicial.");
      await this.deps.sheet.verify();
      await this.deps.verifyPdf();
      request.confirmedAt = this.date(); state.confirmedAt = request.confirmedAt;
      if (state.news === "pendente" && state.requests.at(-1)?.id === request.id) {
        state.news = "ativo";
        state.newsChangedAt = request.confirmedAt;
        request.newsStatus = "ativo";
        request.newsChangedAt = request.confirmedAt;
      }
      let access = state.accesses?.find(item => !item.revokedAt);
      if (!access) {
        access = { id: identifier(), createdAt: this.date() };
        state.accesses = [...(state.accesses || []), access];
      }
      request.windowId = access.id;
      await this.project(session, state);
      await this.attempt(session, state, request, "delivery", parsed.person);
    });
  }
  async download(token: string, receiptId = identifier()): Promise<{ stream: ReadableStream<Uint8Array>; size: number }> {
    const parsed = readToken(token, "download", this.deps.secret);
    if (!parsed || !/^[a-f0-9]{32}$/.test(receiptId)) throw new GuideError(400, "Este link de download é inválido.");
    return this.deps.store.exclusive(parsed.person, async session => {
      const state = this.readable(session.state);
      await this.applyAdmin(session, state, parsed.person);
      const permanent = state.accesses?.find(item => item.id === parsed.id);
      const legacy = state.window?.id === parsed.id ? state.window : undefined;
      if (permanent?.revokedAt) throw new GuideError(410, "Este link não está mais disponível. Solicite um novo acesso pelo formulário.");
      if (!permanent && (!legacy || this.now() >= legacy.expiresAt)) throw new GuideError(410, "Este link não está mais disponível. Solicite um novo acesso pelo formulário.");
      if (legacy && legacy.used >= 3) throw new GuideError(403, "O limite de downloads deste link foi atingido. Solicite um novo acesso pelo formulário.");
      await this.deps.sheet.verify();
      const file = await this.deps.openPdf();
      const previous = state.downloadReceipts?.find(receipt => receipt.id === receiptId);
      if (previous && previous.accessId !== parsed.id) { await file.stream.cancel().catch(() => undefined); throw new GuideError(400, "A confirmação do recebimento é inválida."); }
      try {
        if (!previous) {
          if (legacy) legacy.used += 1;
          state.downloadReceipts ||= [];
          state.downloadReceipts.push({ id: receiptId, accessId: parsed.id, completed: false });
        }
        await this.project(session, state);
      } catch (error) { await file.stream.cancel().catch(() => undefined); throw error; }
      return file;
    });
  }
  async completeDownload(token: string, receiptId: string): Promise<void> {
    const parsed = readToken(token, "download", this.deps.secret);
    if (!parsed || !/^[a-f0-9]{32}$/.test(receiptId)) throw new GuideError(400, "A confirmação do recebimento é inválida.");
    await this.deps.store.exclusive(parsed.person, async session => {
      const state = this.readable(session.state);
      await this.applyAdmin(session, state, parsed.person);
      const receipt = state.downloadReceipts?.find(item => item.id === receiptId && item.accessId === parsed.id);
      if (!receipt) throw new GuideError(400, "A confirmação do recebimento é inválida.");
      if (receipt.completed) return;
      receipt.completed = true;
      await this.project(session, state);
    });
  }
  async unsubscribe(token: string): Promise<void> {
    const parsed = readToken(token, "unsubscribe", this.deps.secret);
    if (!parsed) throw new GuideError(400, "Este link de descadastro é inválido.");
    await this.deps.store.exclusive(parsed.person, async session => {
      const state = this.readable(session.state);
      await this.applyAdmin(session, state, parsed.person);
      if (state.requests.at(-1)?.id !== parsed.id) throw new GuideError(400, "Este link de descadastro é inválido ou foi substituído por uma solicitação mais recente.");
      await this.deps.sheet.verify();
      if (state.news !== "descadastrado") { state.news = "descadastrado"; state.newsChangedAt = this.date(); }
      const latest = state.requests.at(-1)!;
      latest.newsStatus = "descadastrado";
      latest.newsChangedAt = state.newsChangedAt;
      await this.project(session, state);
    });
  }
}
