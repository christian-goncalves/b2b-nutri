import { Sheets } from "../forms/sheets";
import { GuideError, subject, type GuideState } from "./model";

export const GUIDE_SHEET = "Guia Antes da Consulta" as const;
export const GUIDE_STATE_SHEET = "Guia Estado" as const;
export const GUIDE_HEADERS = ["email", "solicitacoes_em", "autorizacao_versao", "autorizacao_em", "confirmado_em", "novidades_status", "novidades_alterado_em", "envio_confirmacao", "envio_material", "acesso_expira_em", "downloads_utilizados"];
export const GUIDE_STATE_HEADERS = ["subject", "state_json"];
const displayDate = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export function guideDisplayDate(value: string | number | undefined): string {
  if (!value) return "";
  const parts = Object.fromEntries(displayDate.formatToParts(new Date(value)).map(part => [part.type, part.value]));
  return `${parts.day}/${parts.month}/${parts.year} | ${parts.hour}:${parts.minute}`;
}
export function guideRow(state: GuideState): string[] {
  const latest = state.requests.at(-1);
  return [state.email, state.requests.map(item => guideDisplayDate(item.at)).join("\n"), state.consent.version, guideDisplayDate(state.consent.at),
    guideDisplayDate(state.confirmedAt), state.news, guideDisplayDate(state.newsChangedAt), latest?.confirmation.status || "pendente", latest?.delivery.status || "pendente",
    guideDisplayDate(state.window?.expiresAt), String(state.window?.used || 0)];
}
export interface GuideAdminEdits { confirmationChanged: boolean; resendConfirmation: boolean; resendMaterial: boolean }
function readDate(value: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{2}) \| (\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new GuideError(503, "Data inválida na planilha do guia. Use dd/mm/aa | HH:mm.");
  const [, day, month, year, hour, minute] = match;
  const date = new Date(`20${year}-${month}-${day}T${hour}:${minute}:00-03:00`);
  if (Number.isNaN(date.valueOf()) || guideDisplayDate(date.toISOString()) !== value) throw new GuideError(503, "Data inválida na planilha do guia. Use dd/mm/aa | HH:mm.");
  return date.toISOString();
}
function applyManualEdits(state: GuideState, row: string[]): GuideAdminEdits {
  const expected = guideRow(state);
  if (row[0]?.trim().toLowerCase() !== state.email) throw new GuideError(503, "O e-mail do registro técnico não corresponde à planilha.");
  const changed = (index: number) => (row[index] || "") !== expected[index];
  if ([1, 2, 3].some(changed)) throw new GuideError(503, "Histórico ou autorização divergente na planilha. Confira o registro antes de continuar.");
  const latest = state.requests.at(-1);
  const confirmationChanged = changed(4) && Boolean(row[4]);
  if (confirmationChanged) {
    if (!latest) throw new GuideError(503, "Não há solicitação para confirmar administrativamente.");
    latest.confirmedAt = readDate(row[4]); state.confirmedAt = latest.confirmedAt;
  }
  if (changed(5)) {
    if (!(["pendente", "ativo", "descadastrado"] as string[]).includes(row[5] || "")) throw new GuideError(503, "Status de novidades inválido na planilha.");
    state.news = row[5] as GuideState["news"];
    if (!changed(6)) state.newsChangedAt = new Date().toISOString();
  }
  if (changed(6)) state.newsChangedAt = row[6] ? readDate(row[6]) : "";
  const resendConfirmation = row[7] === "reenviar";
  const resendMaterial = row[8] === "reenviar";
  if ([confirmationChanged, resendConfirmation, resendMaterial].filter(Boolean).length > 1) throw new GuideError(503, "Execute uma ação administrativa de e-mail por vez.");
  if ((changed(7) && !resendConfirmation) || (changed(8) && !resendMaterial)) throw new GuideError(503, "Para solicitar novo envio, escreva reenviar na coluna correspondente.");
  if (changed(9)) {
    if (!state.window || !row[9]) throw new GuideError(503, "Prazo de acesso inválido na planilha.");
    state.window.expiresAt = Date.parse(readDate(row[9]));
  }
  if (changed(10)) {
    const value = row[10] || "";
    if (!state.window || !/^[0-3]$/.test(value)) throw new GuideError(503, "Downloads utilizados deve ser um número de 0 a 3.");
    state.window.used = Number(value);
  }
  return { confirmationChanged, resendConfirmation, resendMaterial };
}
export class GuideSheets {
  constructor(private sheets: Sheets) {}
  async verify(): Promise<void> {
    await this.sheets.verifyHeaders(GUIDE_SHEET, GUIDE_HEADERS);
  }
  async verifyTechnical(): Promise<void> {
    await this.sheets.verifyHeaders(GUIDE_STATE_SHEET, GUIDE_STATE_HEADERS);
  }
  async readState(person: string): Promise<{ state: GuideState | null; admin: GuideAdminEdits }> {
    const rows = await this.sheets.readValues(`'${GUIDE_STATE_SHEET}'!A2:B`);
    const matches = rows.filter(row => row[0] === person);
    if (matches.length > 1) throw new Error("Duplicate technical guide rows require reconciliation");
    if (!matches.length) return { state: null, admin: { confirmationChanged: false, resendConfirmation: false, resendMaterial: false } };
    const state = JSON.parse(matches[0][1] || "null") as GuideState | null;
    if (!state || state.schema !== 1 || !Array.isArray(state.requests) || subject(state.email) !== person) throw new Error("Invalid technical guide state");
    const visible = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:K`);
    const visibleMatches = visible.filter(row => row[0]?.trim().toLowerCase() === state.email);
    if (visibleMatches.length !== 1) throw new GuideError(503, "A linha do guia precisa de conferência.");
    return { state, admin: applyManualEdits(state, visibleMatches[0]) };
  }
  async saveState(person: string, state: GuideState): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_STATE_SHEET}'!A2:A`);
    const matches = rows.flatMap((row, index) => row[0] === person ? [index + 2] : []);
    if (matches.length > 1) throw new Error("Duplicate technical guide rows require reconciliation");
    const values = [person, JSON.stringify(state)];
    if (matches.length) await this.sheets.updateValues(`'${GUIDE_STATE_SHEET}'!A${matches[0]}:B${matches[0]}`, values);
    else await this.sheets.append(GUIDE_STATE_SHEET, values);
  }
  async ensureNew(email: string): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:A`);
    if (rows.some(row => row[0]?.trim().toLowerCase() === email)) throw new GuideError(503, "Existe um registro sem estado operacional correspondente. Escreva para contato@b2bnutris.com para conferência.");
  }
  async write(state: GuideState): Promise<void> {
    const rows = await this.sheets.readValues(`'${GUIDE_SHEET}'!A2:A`);
    const matches = rows.flatMap((row, index) => row[0]?.trim().toLowerCase() === state.email ? [index + 2] : []);
    if (matches.length > 1) throw new Error("Duplicate guide rows require reconciliation");
    const values = guideRow(state);
    if (matches.length === 1) await this.sheets.updateValues(`'${GUIDE_SHEET}'!A${matches[0]}:K${matches[0]}`, values);
    else await this.sheets.append(GUIDE_SHEET, values);
  }
}
