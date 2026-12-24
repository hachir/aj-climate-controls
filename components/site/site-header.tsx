"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Phone, Wrench, X } from "lucide-react";
import { company } from "@/lib/site-content";
import styles from "./site.module.css";

const links = [
  { label: "Services", href: "/#services" },
  { label: "About", href: "/#about" },
  { label: "Equipment", href: "/#equipment" },
  { label: "Field tools", href: "/tools" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        {/* The spoken name includes the visible name and tagline, so voice control users can say what they see. */}
        <a className={styles.brand} href="/" aria-label={`EME Mechanical, ${company.tagline}, home`}>
          <img src="/logo-mark.svg" alt="" width="40" height="40" />
          <span>
            <strong><span className={styles.brandEme}>EME</span> Mechanical</strong>{" "}
            <small>{company.tagline}</small>
          </span>
        </a>

        <nav className={styles.nav} aria-label="Main">
          {links.map((link) => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
        </nav>

        <div className={styles.headerActions}>
          <a className={styles.headerPhone} href={company.phoneHref}>
            <Phone aria-hidden="true" />
            {company.phone}
          </a>
          <a className={`${styles.buttonPrimary} ${styles.cta}`} href="/#request">
            <Wrench aria-hidden="true" /> Request service
          </a>
          <button
            ref={menuButton}
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="site-menu" className={styles.mobileMenu} data-open={open} aria-label="Mobile">
        {links.map((link) => (
          <a key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</a>
        ))}
        <a href={company.phoneHref} onClick={() => setOpen(false)}>
          Call {company.phone}
        </a>
        <a className={`${styles.buttonPrimary} ${styles.cta}`} href="/#request" onClick={() => setOpen(false)}>
          <Wrench aria-hidden="true" /> Request service
        </a>
      </nav>
    </header>
  );
}
