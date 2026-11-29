import { get, head } from "@vercel/blob";
import { Sheets, sheetsConfig } from "../forms/sheets";
import { upstashConfig } from "../forms/shared-kv";
import { GuideRedisStore, GuideSheetStore } from "./store";
import { GuideSheets } from "./projection";
import { GuideService } from "./service";
import { sendGuideMail } from "./email";

export function guideSettings() {
  if (process.env.GUIDE_ENABLED !== "true") throw new Error("Guide capture disabled");
  const origin = process.env.GUIDE_ALLOWED_ORIGIN;
  const secret = process.env.GUIDE_TOKEN_SECRET || process.env.FORMS_UNSUBSCRIBE_SECRET;
  const pathname = process.env.GUIDE_BLOB_PATH;
  if (!origin || !secret || secret.length < 32 || !pathname) throw new Error("Guide configuration unavailable");
  const url = new URL(origin);
  if (url.origin !== origin || (url.protocol !== "https:" && !(process.env.NODE_ENV === "development" && url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) throw new Error("Invalid guide origin");
  return { origin, secret, pathname };
}
export function guideService() {
  const config = guideSettings();
  const redis = upstashConfig();
  const sheet = new GuideSheets(new Sheets(sheetsConfig()));
  const legacy = new GuideRedisStore(redis);
  const store = process.env.GUIDE_SHEETS_SOURCE_OF_TRUTH === "true" ? new GuideSheetStore(redis, sheet) : legacy;
  return new GuideService({
    store, legacySuppressed: email => legacy.legacySuppressed(email), sheet,
    send: sendGuideMail, origin: config.origin, secret: config.secret,
    verifyPdf: async () => {
      const file = await head(config.pathname);
      if (file.contentType.split(";")[0] !== "application/pdf" || file.size <= 0) throw new Error("Guide PDF unavailable");
    },
    openPdf: async () => {
      const file = await get(config.pathname, { access: "private", useCache: false });
      if (!file || file.statusCode !== 200 || file.blob.contentType.split(";")[0] !== "application/pdf") throw new Error("Guide PDF unavailable");
      return { stream: file.stream, size: file.blob.size };
    },
  });
}
