import type { ReactNode } from "react";

export function LegalDocument({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: ReactNode;
}) {
  return (
    <main className="legal-document">
      <article className="legal-document__content site-container">
        <span className="section-heading__eyebrow">B2B Nutris</span>
        <h1>{title}</h1>
        <p className="legal-document__updated">Atualizado em {updatedAt}</p>
        <div className="legal-document__body">{children}</div>
      </article>
    </main>
  );
}
