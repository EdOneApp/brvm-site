"use client";
import { useEffect, useState } from "react";
import Mark from "./Mark";

/** Écran d'ouverture, une fois par session. */
export default function Loader() {
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("xofa_intro") === "1"; sessionStorage.setItem("xofa_intro", "1"); } catch {}
    if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setShow(true);
    const t1 = setTimeout(() => setDone(true), 1550), t2 = setTimeout(() => setShow(false), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);
  if (!show) return null;
  return (
    <div className={`xo-loader${done ? " done" : ""}`} aria-hidden="true">
      <div className="inner"><Mark id="l" /><div className="word">Xofa</div><div className="ticks">BRVM · XOF · UEMOA</div></div>
    </div>
  );
}
