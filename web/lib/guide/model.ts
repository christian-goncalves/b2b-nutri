import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const DAY = 86_400_000;
export type MailStatus = "pendente" | "enviando" | "aceito_smtp" | "falhou" | "incerto";
export interface Attempt { status: MailStatus; at?: string; messageId?: string }
export interface GuideRequest {
  id: string; key: string; at: string; version: string; tokenHash: string;
  confirmedAt?: string; windowId?: string; confirmation: Attempt; delivery: Attempt;
  deliveryResends?: number;
  newsStatus?: "pendente" | "ativo" | "descadastrado";
  newsChangedAt?: string;
}
export interface GuideAccess { id: string; createdAt: string; revokedAt?: string }
export interface GuideState {
  schema: 1; email: string; requests: GuideRequest[];
  consent: { version: string; at: string };
  confirmedAt?: string;
  news: "pendente" | "ativo" | "descadastrado"; newsChangedAt: string;
  accesses?: GuideAccess[];
  downloadReceipts?: { id: string; accessId: string; completed: boolean }[];
  window?: { id: string; expiresAt: number; used: number };
  projection: "dirty" | "writing" | "clean" | "incerto";
}
export type TokenKind = "confirm" | "download" | "unsubscribe";
export function subject(email: string) { return createHash("sha256").update(email).digest("hex"); }
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function identifier() { return randomBytes(16).toString("hex"); }
export function makeToken(kind: TokenKind, person: string, id: string, secret: string) {
  const payload = `${kind}.${person}.${id}`;
  return `${payload}.${createHmac("sha256", secret).update(`b2b-guide:${payload}`).digest("base64url")}`;
}
export function readToken(token: string, kind: TokenKind, secret: string): { person: string; id: string } | null {
  if (token.length > 220) return null;
  const [type, person, id, sig, extra] = token.split(".");
  if (type !== kind || !/^[a-f0-9]{64}$/.test(person || "") || !/^[a-f0-9]{32}$/.test(id || "") || !sig || extra !== undefined) return null;
  const expected = makeToken(kind, person, id, secret).split(".")[3];
  const given = Buffer.from(sig); const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted) ? { person, id } : null;
}
export class GuideError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
