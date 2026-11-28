"use client";
import { motion } from "framer-motion";
import type { ReactNode, CSSProperties } from "react";
import { daysSince, fmtDate } from "@/lib/format";
import { MaskTitle } from "@/components/fx/Fx";
import type { Market } from "@/lib/market";

export function Reveal({ children, delay = 0, className, style, as = "div" }: { children: ReactNode; delay?: number; className?: string; style?: CSSProperties; as?: "div" | "section" | "li" }) {
  const M = motion[as];
  return (
    <M className={className} style={style} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </M>
  );
}

export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <section className="page-hero">
      <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
      {typeof title === "string" ? <MaskTitle as="h1" text={title} play delay={0.1} /> : <Reveal delay={0.06}><h1>{title}</h1></Reveal>}
      {lead && <Reveal delay={0.12}><p className="lead">{lead}</p></Reveal>}
      {children && <Reveal delay={0.18}>{children}</Reveal>}
    </section>
  );
}

export function SessionPill({ market, source }: { market?: Market; source?: string }) {
  if (!market) return <div className="session-pill"><span className="blink" /> Chargement de la séance…</div>;
  const age = daysSince(market.date);
  const stale = age !== null && age > 4;
  return (
    <div className="session-pill"><span className={`blink${stale ? " stale" : ""}`} /> {stale ? "Dernière séance disponible" : "Séance du"} {fmtDate(market.date, true)} · {source === "drive" ? "historique actif" : "instantané embarqué"}</div>
  );
}

export function Freshness({ market }: { market?: Market }) {
  if (!market) return null;
  const age = daysSince(market.date);
  if (age === null || age <= 4) return null;
  return (
    <div className="banner warn"><span className="bi">!</span><div><b>Les cours affichés datent du {fmtDate(market.date, true)}.</b> La collecte automatique depuis brvm.org reprend : les chiffres se mettront à jour d&apos;eux-mêmes. Les données ci-dessous restent les dernières réellement publiées.</div></div>
  );
}

export function Banner({ kind = "info", children, icon = "i" }: { kind?: "info" | "warn"; children: ReactNode; icon?: string }) {
  return <div className={`banner ${kind}`}><span className="bi">{icon}</span><div>{children}</div></div>;
}

export function Skeleton({ h = 200 }: { h?: number }) {
  return <div className="skeleton" style={{ height: h }} aria-hidden="true" />;
}
