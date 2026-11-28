import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui";
import { MaskTitle, Parallax } from "@/components/fx/Fx";

export type Sec = { id: string; titre: string; corps: ReactNode };
/** Mise en page d'article long : héros, image, sommaire collant, sections numérotées. */
export default function Article({ eyebrow, title, lead, image, imageAlt, sections, next }: { eyebrow: string; title: string; lead: string; image?: string; imageAlt?: string; sections: Sec[]; next?: { href: string; label: string }[] }) {
  return (
    <>
      <section className="page-hero">
        <Reveal><span className="eyebrow">{eyebrow}</span></Reveal>
        <MaskTitle as="h1" text={title} play delay={0.1} />
        <Reveal delay={0.2}><p className="lead">{lead}</p></Reveal>
      </section>
      {image && <Reveal style={{ marginBottom: 50 }}><Parallax src={image} alt={imageAlt || ""} ratio="21/9" /></Reveal>}
      <div className="layout-side">
        <nav className="toc" aria-label="Sommaire">{sections.map((s, i) => <a key={s.id} href={`#${s.id}`}><span className="mono" style={{ color: "var(--kola)", marginRight: 8 }}>{String(i + 1).padStart(2, "0")}</span>{s.titre}</a>)}</nav>
        <article className="prose">
          {sections.map((s, i) => (
            <Reveal key={s.id} as="section" style={{ scrollMarginTop: 120 }}>
              <div id={s.id} />
              <span className="chapter-num">{String(i + 1).padStart(2, "0")}</span>
              <h2 style={{ marginTop: 8 }}>{s.titre}</h2>
              {s.corps}
            </Reveal>
          ))}
          {next && <div className="learn-list" style={{ marginTop: 60 }}>{next.map((n, i) => <Link key={n.href} className="learn-row" href={n.href}><span className="mono">{i === 0 ? "SUITE" : "VOIR"}</span><span className="t">{n.label}</span><span className="s" /><span className="arr">→</span></Link>)}</div>}
        </article>
      </div>
    </>
  );
}
