import { subject, type GuideState } from "./model";
import type { GuideAdminEdits, GuideSheets } from "./projection";

export interface GuideSession { state: GuideState | null; admin?: GuideAdminEdits; save(state: GuideState): Promise<void> }
export interface GuideStore { exclusive<T>(person: string, work: (session: GuideSession) => Promise<T>): Promise<T> }

export class GuideSheetStore implements GuideStore {
  constructor(private sheets: GuideSheets) {}
  async exclusive<T>(person: string, work: (session: GuideSession) => Promise<T>): Promise<T> {
    if (!/^[a-f0-9]{64}$/.test(person)) throw new Error("Invalid guide subject");
    await this.sheets.verifyTechnical();
    const { state, admin } = await this.sheets.readState(person);
    const session: GuideSession = { state, admin, save: async next => {
      await this.sheets.saveState(person, next);
      session.state = next;
    } };
    return work(session);
  }
}
