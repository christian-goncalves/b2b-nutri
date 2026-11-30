"use client";

import { useRef, useState, type ReactNode } from "react";
import { GuideCaptureForm } from "@/components/guide-capture-form";

type GuideCaptureActionProps = {
  buttonId: string;
  dialogId: string;
  buttonClassName: string;
  buttonVariant?: "primary" | "wine";
  label: string;
  note?: ReactNode;
};

export function GuideCaptureAction({ buttonId, dialogId, buttonClassName, buttonVariant = "primary", label, note }: GuideCaptureActionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [formRevision, setFormRevision] = useState(0);
  const titleId = `${dialogId}-title`;

  function openDialog() {
    dialogRef.current?.showModal();
    dialogRef.current?.querySelector<HTMLInputElement>("input")?.focus();
  }

  function closeDialog() {
    dialogRef.current?.close();
    setFormRevision(revision => revision + 1);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={buttonId}
        className={`btn btn--${buttonVariant} ${buttonClassName}`}
        type="button"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        onClick={openDialog}
      >
        {label}
      </button>
      {note}

      <dialog
        ref={dialogRef}
        id={dialogId}
        className="guide-dialog"
        aria-labelledby={titleId}
        onClose={() => triggerRef.current?.focus()}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <div className="guide-dialog__panel">
          <button className="guide-dialog__close" type="button" onClick={closeDialog} aria-label="Fechar janela">
            <span aria-hidden="true">×</span>
          </button>
          <p className="hero-eyebrow">Material gratuito para nutricionistas</p>
          <h2 id={titleId}>
            Receba o Guia <em>Antes da Consulta</em>
          </h2>
          <p className="guide-dialog__intro">Informe seu e-mail e marque a autorização. Você receberá uma mensagem para confirmar o endereço e, depois, o acesso ao guia.</p>
          <GuideCaptureForm key={formRevision} idPrefix={dialogId} compact />
        </div>
      </dialog>
    </>
  );
}
