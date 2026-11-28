"use client";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { fmtNum } from "@/lib/format";

/** Titre révélé mot à mot, chaque mot glisse depuis un masque. `*mot*` = italique doré. */
export function MaskTitle({ text, as = "h2", className, delay = 0, play }: { text: string; as?: "h1" | "h2" | "h3"; className?: string; delay?: number; play?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const on = play ?? seen;
  const T = motion[as];
  const words = text.split(" ");
  return (
    <T ref={ref} className={className} aria-label={text.replace(/\*/g, "")}>
      {words.map((w, i) => {
        const em = w.startsWith("*") || w.endsWith("*");
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} className="mask-word" aria-hidden="true">
            <motion.span style={{ display: "inline-block" }} initial={{ y: "110%", rotate: 5 }} animate={on ? { y: 0, rotate: 0 } : {}} transition={{ duration: 1.05, delay: delay + i * 0.06, ease: [0.16, 1, 0.3, 1] }}>
              {em ? <em>{clean}</em> : clean}&nbsp;
            </motion.span>
          </span>
        );
      })}
    </T>
  );
}

/** Nombre qui défile jusqu'à sa valeur quand il entre à l'écran. */
export function Counter({ value, decimals = 0, suffix = "", prefix = "" }: { value: number; decimals?: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const t0 = performance.now(), d = 1600; let raf = 0;
    const step = (now: number) => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 4); setV(value * e); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [seen, value]);
  return <span ref={ref}>{prefix}{fmtNum(v, decimals)}{suffix}</span>;
}

/** Image en parallaxe dans un cadre. */
export function Parallax({ src, alt, caption, ratio = "4/5" }: { src: string; alt: string; caption?: string; ratio?: string }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const s = useTransform(scrollYProgress, [0, 1], [1.12, 1]);
  return (
    <figure ref={ref} className="parallax" style={{ aspectRatio: ratio, margin: 0 }}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: s }} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** Rangée horizontale épinglée : défile latéralement pendant le défilement vertical. */
export function HorizontalPin({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (matchMedia("(max-width: 760px), (prefers-reduced-motion: reduce)").matches) { if (wrap.current) wrap.current.style.overflowX = "auto"; return; }
    let ctx: { revert: () => void } | null = null;
    (async () => {
      const { gsap } = await import("gsap"); const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const dist = () => track.current!.scrollWidth - window.innerWidth;
        gsap.to(track.current, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: wrap.current, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      });
    })();
    return () => ctx?.revert();
  }, []);
  return <div ref={wrap} className="hpin bleed"><div ref={track} className="hpin-track">{children}</div></div>;
}

export function Marquee({ items, rev = false }: { items: ReactNode[]; rev?: boolean }) {
  return (
    <div className={`marquee bleed${rev ? " rev" : ""}`} aria-hidden="true">
      <div className="marquee-track">{items}{items}</div>
    </div>
  );
}
