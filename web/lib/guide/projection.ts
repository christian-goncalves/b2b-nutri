import { Sheets } from "../forms/sheets";
import { GuideError, subject, type GuideRequest, type GuideState } from "./model";

export const GUIDE_SHEET = "Guia Antes da Consulta" as const;
export const GUIDE_STATE_SHEET = "Guia Estado" as const;
export const GUIDE_HEADERS = ["solicitacao_id", "email", "solicitacao_em", "autorizacao_versao", "autorizacao_em", "confirmado_em", "novidades_status", "novidades_alterado_em", "envio_confirmacao", "envio_material", "acesso_expira_em", "downloads_utilizados"];
export const GUIDE_STATE_HEADERS = ["registro_id", "tipo", "subject", "state_json"];
const displayDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const EMPTY_ADMIN: GuideAdminEdits = { confirmationChanged: false, resendConfirmation: false, resendMaterial: false, revokeAccess: false };

export function guideDisplayDate(value: string | number | undefined): string {
  if (!value) return "";
  const parts = Object.fromEntries(displayDate.formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.day}/${parts.month}/${parts.year} | ${parts.hour}:${parts.minute}`;
}

export function guideRow(state: GuideState, request: GuideRequest = state.requests.at(-1)!): string[] {
  const access = state.accesses?.find(item => item.id === request.windowId);
  const legacy = state.window?.id === request.windowId ? state.window : undefined;
  const accessValue = access ? access.revokedAt ? "revogado" : "permanente"
    : legacy ? guideDisplayDate(legacy.expiresAt) : "";
  const downloads = access ? String(state.downloadReceipts?.filter(receipt => receipt.completed).length || 0)
    : String(legacy?.used || 0);
  return [request.id, state.email, guideDisplayDate(request.at), request.version, guideDisplayDate(request.at),
    guideDisplayDate(request.confirmedAt), request.newsStatus || (state.requests.at(-1)?.id === request.id ? state.news : ""),
    guideDisplayDate(request.newsChangedAt), request.confirmation.status || "pendente", request.delivery.status || "pendente",
    accessValue, downloads];
}

export interface GuideAdminEdits { confirmationChanged: boolean; resendConfirmation: boolean; resendMaterial: boolean; revokeAccess: boolean }

function readDate(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{2}) \| (\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new GuideError(503, "Data inválida na planilha do guia. Use dd/mm/aa | HH:mm.");
  const [, day, month, year, hour, minute] = match;
  const date = new Date(`20${year}-${month}-${day}T${hour}:${minute}:00-03:00`);
  if (Number.isNaN(date.valueOf()) || guideDisplayDate(date.toISOString()) !== value) throw new GuideError(503, "Data inválida na planilha do guia. Use dd/mm/aa | HH:mm.");
  return date.toISOString();
}

function applyManualEdits(state: GuideState, request: GuideRequest, row: string[]): GuideAdminEdits {
  const expected = guideRow(state, request);
  if (row[0] !== request.id || row[1]?.trim().toLowerCase() !== state.email) throw new GuideError(503, "O ID e o e-mail do registro técnico não correspondem à planilha.");
  const changed = (index: number) => (row[index] || "") !== expected[index];
  if ([2, 3, 4].some(changed)) throw new GuideError(503, "Solicitação ou autorização divergente na planilha. Confira o registro antes de continuar.");
  const confirmationChanged = changed(5) && Boolean(row[5]);
  if (confirmationChanged) {
    request.confirmedAt = readDate(row[5]);
    state.confirmedAt = request.confirmedAt;
  }
  if (changed(6)) {
    const allowedNewsStatuses: string[] = ["pendente", "ativo", "descadastrado"];
    if (!allowedNewsStatuses.includes(row[6] || "")) throw new GuideError(503, "Status de novidades inválido na planilha.");
    request.newsStatus = row[6] as GuideState["news"];
    state.news = request.newsStatus;
    if (!changed(7)) request.newsChangedAt = state.newsChangedAt = new Date().toISOString();
  }
  if (changed(7)) request.newsChangedAt = state.newsChangedAt = row[7] ? readDate(row[7]) : "";
  const resendConfirmation = row[8] === "reenviar";
  const resendMaterial = row[9] === "reenviar";
  let revokeAccess = false;
  if (changed(10)) {
    const access = state.accesses?.find(item => item.id === request.windowId);
    if (row[10] === "revogar" && access && !access.revokedAt) revokeAccess = true;
    else if (state.window && state.window.id === request.windowId && row[10]) state.window.expiresAt = Date.parse(readDate(row[10]));
    else throw new GuideError(503, "Acesso divergente na planilha. Para revogar um link permanente, escreva revogar na coluna acesso_expira_em.");
  }
  if ([confirmationChanged, resendConfirmation, resendMaterial, revokeAccess].filter(Boolean).length > 1) throw new GuideError(503, "Execute uma ação administrativa por vez.");
  if ((changed(8) && !resendConfirmation) || (changed(9) && !resendMaterial)) throw new GuideError(503, "Para solicitar novo envio, escreva reenviar na coluna correspondente.");
  if (changed(11)) {
    const value = row[11] || "";
    if (!state.window || state.window.id !== request.windowId || !/^[0-3]$/.test(value)) throw new GuideError(503, "Downloads utilizados deve ser um número de 0 a 3 nos registros antigos.");
    state.window.used = Number(value);
  }
  return { confirmationChanged, resendConfirmation, resendMaterial, revokeAccess };
}

function readAdminRow(state: GuideState, request: GuideRequest, row: string[]): GuideAdminEdits {
  return applyManualEdits(state, request, row);
}

function parseTechnicalState(row: string[]): GuideState | null {
  let value: unknown;
  try { value = JSON.parse(row[3] || "null"); } catch { throw new Error("Invalid technical guide state JSON"); }
  if (!value || typeof value !== "object") throw new Error("Invalid technical guide state");
  const state = value as GuideState;
  if (state.schema !== 1 || !Array.isArray(state.requests) || state.requests.length !== 1 || subject(state.email) !== row[2] || row[0] !== state.requests[0]?.id || row[1] !== "solicitacao") throw new Error("Invalid technical guide request row");
  return state;
}

export class GuideSheets {
  constructor(private sheets: Sheets) {}
  async verify(): Promise<void> {
    await this.sheets.verifyHeaders(GUIDE_SHEET, GUIDE_HEADERS);
  }
  async verifyTechnical(): Promise<void> {
    await this.sheets.verifyHeaders(GUIDE_STATE_SHEET, GUIDE_STATE_HEADERS);
  }
  async ensureNew(email: string): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_SHEET}'!B2:B`);
    if (rows.some(row => row[0]?.trim().toLowerCase() === email)) throw new GuideError(503, "Existe registro do guia sem estado operacional correspondente. Confira as duas guias antes de continuar.");
  }
  async readAdmin(state: GuideState): Promise<GuideAdminEdits> {
    const latest = state.requests.at(-1);
    if (!latest) return { ...EMPTY_ADMIN };
    const rows = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:L`);
    const row = rows.find(item => item[0] === latest.id);
    if (!row) throw new GuideError(503, "O registro administrativo do guia não foi encontrado.");
    return readAdminRow(state, latest, row);
  }
  async readState(person: string): Promise<{ state: GuideState | null; admin: GuideAdminEdits }> {
    const rows = await this.sheets.readValues(`'${GUIDE_STATE_SHEET}'!A2:D`);
    const stateRows = rows.filter(row => row[0] === `estado:${person}` && row[1] === "estado");
    if (stateRows.length > 1) throw new Error("Duplicate canonical technical guide rows require reconciliation");
    if (!stateRows.length) {
      const visible = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:L`);
      if (visible.some(row => row[1]?.trim().toLowerCase() && subject(row[1].trim().toLowerCase()) === person)) {
        throw new GuideError(503, "Existe registro do guia sem estado técnico correspondente. Confira as duas guias antes de continuar.");
      }
      return { state: null, admin: { ...EMPTY_ADMIN } };
    }
    let state: GuideState;
    try { state = JSON.parse(stateRows[0][3] || "null") as GuideState; }
    catch { throw new Error("Invalid canonical technical guide state JSON"); }
    if (!state || state.schema !== 1 || !Array.isArray(state.requests) || stateRows[0][2] !== person || subject(state.email) !== person) throw new Error("Invalid canonical technical guide state");
    const requestRows = rows.filter(row => row[1] === "solicitacao" && row[2] === person).map(parseTechnicalState);
    const byId = new Map(requestRows.flatMap(row => row?.requests.length ? [[row.requests[0].id, row.requests[0]] as const] : []));
    if (byId.size !== requestRows.length) throw new Error("Duplicate technical guide request rows require reconciliation");
    const visible = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:L`);
    const visibleById = new Map<string, string[]>();
    for (const row of visible) {
      if (!row[0]) continue;
      if (visibleById.has(row[0])) throw new Error("Duplicate visible guide request rows require reconciliation");
      visibleById.set(row[0], row);
    }
    for (const request of state.requests) {
      const persisted = byId.get(request.id);
      const row = visibleById.get(request.id);
      if (!persisted || !row || row[1]?.trim().toLowerCase() !== state.email) throw new GuideError(503, "Os registros individuais do guia precisam de conferência.");
      Object.assign(request, persisted);
    }
    if (byId.size !== state.requests.length) throw new Error("Technical guide request ledger differs from canonical state");
    const visibleIdsForEmail = visible.filter(row => row[1]?.trim().toLowerCase() === state.email).map(row => row[0]);
    if (visibleIdsForEmail.length !== state.requests.length || visibleIdsForEmail.some(id => !state.requests.some(request => request.id === id))) {
      throw new GuideError(503, "A contagem de solicitações da planilha não corresponde ao estado técnico.");
    }
    const latest = state.requests.at(-1)!;
    const latestRow = visibleById.get(latest.id)!;
    const admin = applyManualEdits(state, latest, latestRow);
    return { state, admin };
  }
  async saveState(person: string, state: GuideState): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_STATE_SHEET}'!A2:D`);
    const stateMatches = rows.flatMap((row, index) => row[0] === `estado:${person}` && row[1] === "estado" ? [index + 2] : []);
    if (stateMatches.length > 1) throw new Error("Duplicate canonical technical guide rows require reconciliation");
    const canonical = [`estado:${person}`, "estado", person, JSON.stringify(state)];
    if (stateMatches.length) await this.sheets.updateValues(`'${GUIDE_STATE_SHEET}'!A${stateMatches[0]}:D${stateMatches[0]}`, canonical);
    else await this.sheets.append(GUIDE_STATE_SHEET, canonical);
    for (const request of state.requests) {
      const matches = rows.flatMap((row, index) => row[0] === request.id && row[1] === "solicitacao" ? [index + 2] : []);
      if (matches.length > 1) throw new Error("Duplicate technical guide request rows require reconciliation");
      const values = [request.id, "solicitacao", person, JSON.stringify({ ...state, requests: [request] })];
      if (matches.length) await this.sheets.updateValues(`'${GUIDE_STATE_SHEET}'!A${matches[0]}:D${matches[0]}`, values);
      else await this.sheets.append(GUIDE_STATE_SHEET, values);
    }
  }
  async write(state: GuideState): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:L`);
    const matchesById = new Map<string, number[]>();
    rows.forEach((row, index) => {
      const matches = matchesById.get(row[0]) || [];
      matches.push(index + 2);
      matchesById.set(row[0], matches);
    });
    for (const request of state.requests) {
      const matches = matchesById.get(request.id) || [];
      if (matches.length > 1) throw new Error("Duplicate guide request rows require reconciliation");
      const values = guideRow(state, request);
      if (matches.length === 1) await this.sheets.updateValues(`'${GUIDE_SHEET}'!A${matches[0]}:L${matches[0]}`, values);
      else await this.sheets.append(GUIDE_SHEET, values);
    }
  }
}
