import { smtpTransport } from "../forms/email";
import type { GuideMail } from "./service";
import { GUIDE_CONSENT_TEXT } from "./consent";

const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export async function sendGuideMail(mail: GuideMail): Promise<void> {
  const confirmation = mail.kind === "confirmation";
  const title = confirmation ? "Confirme seu e-mail para receber o guia" : "Seu guia Antes da Consulta está disponível";
  const heading = confirmation ? "Confirme seu e-mail" : title;
  const expiration = confirmation ? null : new Date(mail.expiresAt!);
  const expiresAt = expiration ? `${expiration.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })} às ${expiration.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false })}` : "";
  const paragraphs = confirmation ? [
    { text: "Você solicitou o guia gratuito Antes da Consulta e marcou esta autorização:", html: "Você solicitou o guia gratuito <strong>Antes da Consulta</strong> e marcou esta autorização:" },
    { text: `“${GUIDE_CONSENT_TEXT}”`, html: `“${escape(GUIDE_CONSENT_TEXT)}”` },
    { text: "Após a confirmação, enviaremos outro e-mail com acesso ao PDF.", html: "Após a confirmação, enviaremos outro e-mail com acesso ao PDF." },
    { text: "Se você não fez este pedido, ignore esta mensagem.", html: "Se você não fez este pedido, ignore esta mensagem." },
  ] : [
    { text: "Endereço confirmado. Clique no botão abaixo para baixar o seu e-book. O download começará automaticamente.", html: "Endereço confirmado. Clique no botão abaixo para baixar o seu e-book. O download começará automaticamente." },
    { text: `O acesso permite até três downloads em sete dias. Válido até ${expiresAt} (horário de Brasília).`, html: `O acesso permite até três downloads em sete dias. Válido até ${escape(expiresAt)} (horário de Brasília).` },
    { text: "Não é necessário criar conta.", html: "Não é necessário criar conta." },
  ];
  const text = paragraphs.map(paragraph => paragraph.text).join("\n\n");
  const label = confirmation ? "Confirmar meu e-mail" : "Baixar o E-book";
  const result = await smtpTransport().sendMail({
    from: { name: "B2B Nutris", address: process.env.LARK_GUIDE_FROM || process.env.LARK_NEWSLETTER_FROM || "newsletter@b2bnutris.com" },
    to: mail.email, replyTo: "contato@b2bnutris.com", messageId: mail.messageId, subject: title,
    text: `${text}\n\n${label}: ${mail.url}\n\nCancelar o recebimento de novidades: ${mail.unsubscribe}`,
    html: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escape(title)}</title></head><body style="margin:0;background:#FAF3EA;color:#252525;font-family:Arial,sans-serif;line-height:1.6"><main style="max-width:560px;margin:24px auto;padding:28px;background:#fff"><p style="color:#6A6D55;font-weight:bold">B2B Nutris</p><h1 style="font-family:'Playfair Display',Georgia,serif;font-size:28px;line-height:1.25;color:#641D24">${escape(heading)}</h1>${paragraphs.map(paragraph => `<p>${paragraph.html}</p>`).join("")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:separate"><tr><td align="center" bgcolor="#641D24" style="border-radius:999px"><a href="${escape(mail.url)}" style="display:block;padding:14px 22px;border-radius:999px;color:#fff;font-weight:bold;text-align:center;text-decoration:none;text-transform:uppercase">${escape(label.toLocaleUpperCase("pt-BR"))}</a></td></tr></table><p style="font-size:13px"><a href="${escape(mail.unsubscribe)}">Cancelar recebimento de novidades</a></p></main></body></html>`,
  });
  if (!result.accepted?.length || result.rejected?.length) throw Object.assign(new Error("Guide email rejected"), { responseCode: 550 });
}
