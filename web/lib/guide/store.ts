import { randomUUID } from "node:crypto";
import type { UpstashConfig } from "../forms/shared-kv";
import { GuideError, subject, type GuideState } from "./model";
import type { GuideAdminEdits, GuideSheets } from "./projection";

export interface GuideSession { state: GuideState | null; admin?: GuideAdminEdits; save(state: GuideState): Promise<void> }
export interface GuideStore { exclusive<T>(person: string, work: (session: GuideSession) => Promise<T>): Promise<T> }

const SAVE = `if redis.call('GET',KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('SET',KEYS[2],ARGV[2]); redis.call('PEXPIRE',KEYS[1],180000); return 1`;
const RELEASE = `if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('DEL',KEYS[1]) end return 0`;

export class GuideRedisStore implements GuideStore {
  constructor(private config: UpstashConfig, private request: typeof fetch = fetch) {}
  private async command(command: string[]): Promise<unknown> {
    const response = await this.request(this.config.url, {
      method: "POST", headers: { Authorization: `Bearer ${this.config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Guide storage unavailable");
    const data = await response.json();
    if (!data || data.error || !("result" in data)) throw new Error("Invalid guide storage response");
    return data.result;
  }
  async legacySuppressed(email: string): Promise<boolean> {
    return await this.command(["GET", `b2b-nutri:forms:${subject(`newsletter:${email}`)}`]) === "suppressed";
  }
  async exclusive<T>(person: string, work: (session: GuideSession) => Promise<T>): Promise<T> {
    if (!/^[a-f0-9]{64}$/.test(person)) throw new Error("Invalid guide subject");
    const key = `b2b-nutri:guide:${person}`; const lock = `${key}:lock`; const owner = randomUUID();
    if (await this.command(["SET", lock, owner, "NX", "PX", "180000"]) !== "OK") throw new GuideError(409, "Há uma solicitação em processamento. Aguarde e tente novamente.");
    try {
      const raw = await this.command(["GET", key]);
      const state: GuideState | null = raw === null ? null : JSON.parse(String(raw));
      if (state && (state.schema !== 1 || !Array.isArray(state.requests))) throw new Error("Invalid guide state");
      const session: GuideSession = { state, save: async next => {
        if (await this.command(["EVAL", SAVE, "2", lock, key, owner, JSON.stringify(next)]) !== 1) throw new Error("Guide storage lease lost");
        session.state = next;
      } };
      return await work(session);
    } finally {
      // Expiry releases abandoned locks; a lost release response must not repeat external effects.
      await this.command(["EVAL", RELEASE, "1", lock, owner]).catch(() => undefined);
    }
  }
}

export class GuideSheetStore implements GuideStore {
  constructor(private config: UpstashConfig, private sheets: GuideSheets, private request: typeof fetch = fetch) {}
  private async command(command: string[]): Promise<unknown> {
    const response = await this.request(this.config.url, {
      method: "POST", headers: { Authorization: `Bearer ${this.config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command), cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Guide lock unavailable");
    const data = await response.json();
    if (!data || data.error || !("result" in data)) throw new Error("Invalid guide lock response");
    return data.result;
  }
  async exclusive<T>(person: string, work: (session: GuideSession) => Promise<T>): Promise<T> {
    if (!/^[a-f0-9]{64}$/.test(person)) throw new Error("Invalid guide subject");
    const lock = `b2b-nutri:guide:${person}:lock`; const owner = randomUUID();
    if (await this.command(["SET", lock, owner, "NX", "PX", "180000"]) !== "OK") throw new GuideError(409, "Há uma solicitação em processamento. Aguarde e tente novamente.");
    try {
      await this.sheets.verifyTechnical();
      const { state, admin } = await this.sheets.readState(person);
      const session: GuideSession = { state, admin, save: async next => {
        if (await this.command(["GET", lock]) !== owner) throw new Error("Guide lock lost");
        await this.sheets.saveState(person, next);
        session.state = next;
      } };
      return await work(session);
    } finally {
      await this.command(["EVAL", RELEASE, "1", lock, owner]).catch(() => undefined);
    }
  }
}
