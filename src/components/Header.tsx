"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Mark from "./Mark";
import Ticker from "./Ticker";
import { NAV } from "@/lib/nav";

const chev = <svg viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 1.5l5 5 5-5" /></svg>;

export default function Header() {
  const path = (usePathname() || "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    // On bloque le défilement sur <html> (et non <body>) pour garder l'en-tête collant en place.
    document.documentElement.style.overflow = open ? "hidden" : "";
    const l = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (l) { if (open) l.stop(); else l.start(); }
  }, [open]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);
  const isActive = (href: string) => path === href || (href !== "/" && path.startsWith(href + "/")) || (path === "/detail" && href === "/actions");

  return (
    <header className={`site-header${scrolled ? " scrolled" : ""}`}>
      <Ticker />
      <div className="wrap topbar">
        <Link href="/" className="brand" aria-label="Xofa, accueil"><Mark id="h" /><div>Xofa<small>Bourse régionale · UEMOA</small></div></Link>
        <button className="nav-toggle" type="button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} onClick={() => setOpen(!open)}><span /></button>
        <nav className="nav" aria-label="Navigation principale">
          <Link href="/" className={path === "/" ? "active" : ""}>Tableau de bord</Link>
          {NAV.map(g => (
            <div key={g.label} className={`nav-group${g.items.some(i => isActive(i.href)) ? " active" : ""}`}>
              <button type="button" aria-haspopup="true">{g.label}{chev}</button>
              <div className="nav-drop">
                {g.items.map(i => <Link key={i.href} href={i.href} className={isActive(i.href) ? "active" : ""}>{i.label}<span>{i.desc}</span></Link>)}
              </div>
            </div>
          ))}
          <Link className="btn btn-primary btn-sm nav-cta" href="/bons-plans">Bons plans du jour <span className="arr">→</span></Link>
        </nav>
      </div>
    </header>
  );
}
