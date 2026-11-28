"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import Mark from "./Mark";

const LoaderScene = dynamic(() => import("@/components/three/LoaderScene"), { ssr: false });
const DURATION = 3400;
const PHASES = ["Ouverture de la séance", "Réception des ordres", "Confrontation du carnet", "Fixation des cours", "Publication de la cote"];
const TAPE = "SNTS · ORAC · SGBC · ECOC · ETIT · CBIBF · SIBC · BOAC · NSBC · TTLC · SLBC · PALC · SPHC · CIEC · SDCC · ONTBF · BICC · UNXC";

/** Écran d'ouverture en 3D : une séance de bourse se dessine. Une fois par session. */
export default function Loader() {
  const [show, setShow] = useState(true);
  const [pct, setPct] = useState(0);
  const progress = useRef(0);
  useEffect(() => {
    let seen = false;
    try { seen = !!sessionStorage.getItem("xofa_intro"); } catch {}
    const done = () => { setShow(false); try { sessionStorage.setItem("xofa_intro", "1"); } catch {} document.documentElement.style.overflow = ""; window.dispatchEvent(new Event("xofa:loaded")); };
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) { setShow(false); window.dispatchEvent(new Event("xofa:loaded")); return; }
    document.documentElement.style.overflow = "hidden";
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      progress.current = t; setPct(Math.round((1 - Math.pow(1 - t, 2)) * 100));
      if (t < 1) raf = requestAnimationFrame(tick); else setTimeout(done, 450);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const phase = PHASES[Math.min(PHASES.length - 1, Math.floor((pct / 100) * PHASES.length))];
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="xl" className="xl" exit={{ opacity: 0, transition: { delay: 0.95, duration: 0.2 } }}>
          <div className="xl-glow" />
          <div className="xl-stage"><LoaderScene progress={progress} /></div>
          <div className="xl-top"><Mark id="l" /> Xofa · Bourse régionale</div>
          <div className="xl-tape" aria-hidden="true"><div>{TAPE} · {TAPE} · {TAPE}</div></div>
          <div className="xl-bottom">
            <p className="xl-title">La séance <em>s&apos;ouvre</em></p>
            <div className="xl-bar">
              <div className="row"><span>{phase}</span><span className="pct">{pct}<small>%</small></span></div>
              <div className="track"><i style={{ width: `${pct}%` }} /></div>
            </div>
          </div>
          {["#d8b36a", "#1fa37a", "#0a1914"].map((c, i) => (
            <motion.div key={c} style={{ position: "absolute", inset: 0, background: c, transformOrigin: "bottom" }}
              initial={{ scaleY: 0 }} animate={{ scaleY: 0 }}
              exit={{ scaleY: [0, 1, 1], y: ["0%", "0%", "-100%"] }}
              transition={{ duration: 1.05, delay: i * 0.08, ease: [0.87, 0, 0.13, 1], times: [0, 0.5, 1] }} />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
