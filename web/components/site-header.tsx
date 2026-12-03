"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MobileMenu } from "./mobile-menu";

const links = [
  { href: "/", label: "INÍCIO" },
  { href: "/ebooks", label: "E-BOOKS" },
  { href: "/biblioteca", label: "BIBLIOTECA" },
  { href: "/#sobre", label: "SOBRE A AUTORA" },
];

export function SiteHeader() {
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);
  const directionStartY = useRef(0);
  const scrollDirection = useRef<"up" | "down" | null>(null);
  const mobileMenuOpen = useRef(false);

  useEffect(() => {
    const updateVisibility = () => {
      const currentScrollY = Math.max(window.scrollY, 0);

      if (currentScrollY === 0) {
        setIsHidden(false);
        lastScrollY.current = 0;
        directionStartY.current = 0;
        scrollDirection.current = null;
        return;
      }

      if (mobileMenuOpen.current) {
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        directionStartY.current = currentScrollY;
        scrollDirection.current = null;
        return;
      }

      const nextDirection = currentScrollY > lastScrollY.current ? "down" : "up";

      if (nextDirection !== scrollDirection.current) {
        scrollDirection.current = nextDirection;
        directionStartY.current = lastScrollY.current;
      }

      if (Math.abs(currentScrollY - directionStartY.current) >= 20) {
        setIsHidden(nextDirection === "down");
        directionStartY.current = currentScrollY;
      }

      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = Math.max(window.scrollY, 0);
    directionStartY.current = lastScrollY.current;
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  const handleMobileMenuOpenChange = (isOpen: boolean) => {
    mobileMenuOpen.current = isOpen;
    if (isOpen) setIsHidden(false);
  };

  return (
    <header
      className={`site-header foundation-header${isHidden ? " foundation-header--hidden" : ""}`}
      onFocusCapture={() => setIsHidden(false)}
    >
      <div className="site-container foundation-header__inner">
        <Link className="foundation-brand" href="/" aria-label="B2B Nutris — início">
          <Image
            className="foundation-brand__logo"
            src="/images/logo.png"
            alt=""
            width={1254}
            height={1254}
            priority
          />
          <span className="foundation-brand__name">B2B Nutris</span>
        </Link>

        <nav className="foundation-nav" aria-label="Navegação principal">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <MobileMenu links={links} onOpenChange={handleMobileMenuOpenChange} />
      </div>
    </header>
  );
}
