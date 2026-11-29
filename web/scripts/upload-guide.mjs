import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { put } from "@vercel/blob";

// The source stays in ebooks/. This command uploads its bytes without editing the PDF.
const source = new URL("../../ebooks/00 - Antes da Consulta.pdf", import.meta.url);
const bytes = await readFile(source);
if (bytes.subarray(0, 5).toString() !== "%PDF-") throw new Error("A fonte do guia não é um PDF.");
const sha256 = createHash("sha256").update(bytes).digest("hex");
const pathname = `guias/antes-da-consulta-${sha256.slice(0, 16)}.pdf`;
const blob = await put(pathname, bytes, {
  access: "private", contentType: "application/pdf", addRandomSuffix: false, allowOverwrite: false,
});
const destination = new URL("../.vercel/guide-pdf.json", import.meta.url);
await mkdir(new URL("../.vercel/", import.meta.url), { recursive: true });
await writeFile(destination, JSON.stringify({ pathname: blob.pathname, url: blob.url, sha256, size: bytes.length }, null, 2) + "\n", { mode: 0o600 });
console.log(JSON.stringify({ pathname: blob.pathname, sha256, size: bytes.length, access: "private" }));
