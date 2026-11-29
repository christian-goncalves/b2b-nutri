"use client";

import { useRef, useState, type FormEvent } from "react";
import { GUIDE_CONSENT_TEXT } from "@/lib/guide/consent";

type State = "idle" | "loading" | "error" | "success";
type GuideCaptureFormProps = { idPrefix?: string; compact?: boolean };

export function GuideCaptureForm({ idPrefix = "guide", compact = false }: GuideCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const requestKey = useRef<string | null>(null);
  const pending = useRef(false);
  const emailId = `${idPrefix}-email`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setState("loading"); setMessage("Registrando seu pedido…");
    requestKey.current ||= crypto.randomUUID();
    try {
      const response = await fetch("/api/guia", {
        method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": requestKey.current },
        body: JSON.stringify({ email, consentimento: consent, website: new FormData(event.currentTarget).get("website") || "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === "string" ? result.error : "Não foi possível enviar o pedido. Tente mais tarde.");
      setState("success"); setMessage(result.message);
    } catch (error) {
      setState("error"); setMessage(error instanceof Error ? error.message : "Não foi possível confirmar o pedido. Tente novamente.");
    } finally { pending.current = false; }
  }
  function change() { requestKey.current = null; setState("idle"); setMessage(""); }

  return (
    <div className={`guide-form${compact ? " guide-form--compact" : ""}`} aria-busy={state === "loading"}>
      <form className="contact-form" onSubmit={submit} aria-label="Solicitar o guia Antes da Consulta">
        <label className="field" htmlFor={emailId}>
          <span className="field__label">E-mail</span>
          <input className="control" id={emailId} name="email" type="email" placeholder={compact ? "Seu melhor e-mail" : undefined}
            autoComplete="email" inputMode="email" required maxLength={254} value={email} disabled={state === "loading"}
            onChange={event => { setEmail(event.target.value); change(); }} />
        </label>
        <button className={`btn ${compact ? "btn--wine" : "btn--primary"}`} type="submit" disabled={state === "loading" || state === "success"}>
          {state === "loading" ? "Aguarde" : state === "success" ? "Solicitado" : "Receber guia"}
        </button>
        <label className="guide-form__consent" htmlFor={`${idPrefix}-consent`}>
          <input id={`${idPrefix}-consent`} name="consentimento" type="checkbox" required checked={consent} disabled={state === "loading"}
            onChange={event => { setConsent(event.target.checked); change(); }} />
          <span>{GUIDE_CONSENT_TEXT} <a href="/privacidade">Política de privacidade</a>.</span>
        </label>
        <label className="guide-form__trap" aria-hidden="true">Site<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </form>
      {message && <p className={`guide-form__message guide-form__message--${state}`} role={state === "error" ? "alert" : "status"} aria-live="polite">{message}</p>}
    </div>
  );
}
