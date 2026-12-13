"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GuideCaptureAction } from "@/components/guide-capture-action";

export function HomeHeroInteraction() {
  const [showStickyLink, setShowStickyLink] = useState(false);

  useEffect(() => {
    const trigger = document.getElementById("home-guide-trigger");
    if (!trigger) return;

    const hideNear = Array.from(
      document.querySelectorAll<HTMLElement>(".home-final-cta, .foundation-footer"),
    );

    const updateStickyVisibility = () => {
      const rect = trigger.getBoundingClientRect();
      const pastHero = rect.bottom < 0;
      const nearPageEnd = hideNear.some((element) => {
        const section = element.getBoundingClientRect();
        return section.top < window.innerHeight * 0.88 && section.bottom > 0;
      });
      setShowStickyLink(pastHero && !nearPageEnd);
    };

    updateStickyVisibility();
    window.addEventListener("scroll", updateStickyVisibility, { passive: true });
    window.addEventListener("resize", updateStickyVisibility);
    return () => {
      window.removeEventListener("scroll", updateStickyVisibility);
      window.removeEventListener("resize", updateStickyVisibility);
    };
  }, []);

  return (
    <>
      <GuideCaptureAction
        buttonId="home-guide-trigger"
        dialogId="guide-capture-dialog"
        buttonClassName="home-hero__cta"
        label="Quero meu e-book"
        note={<p className="home-hero__cta-description">Receba gratuitamente o e-book <strong>Antes da Consulta</strong>.</p>}
      />

      <div
        className={`home-sticky-cta${showStickyLink ? " home-sticky-cta--visible" : ""}`}
        aria-hidden={!showStickyLink}
      >
        <div className="home-sticky-cta__copy">
          <strong>B2B Nutris</strong>
          <span>a partir de R$ 19,90</span>
        </div>
        <Link
          className="btn btn--primary home-hero__cta"
          href="/ebooks/comprar-ebook"
          tabIndex={showStickyLink ? 0 : -1}
        >
          Comprar e-book
        </Link>
      </div>
    </>
  );
}
