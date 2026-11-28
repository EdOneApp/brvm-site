"use client";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/** Transition entre les pages : deux volets (or, émeraude) se retirent, le contenu monte. */
export default function Template({ children }: { children: React.ReactNode }) {
  const [first, setFirst] = useState(true);
  useEffect(() => {
    let nav = false;
    try { nav = sessionStorage.getItem("xofa_navigated") === "1"; sessionStorage.setItem("xofa_navigated", "1"); } catch {}
    setFirst(!nav);
  }, []);
  return (
    <>
      {!first && (
        <div className="xo-curtain" aria-hidden="true">
          {["#d8b36a", "#0f6e52"].map((c, i) => (
            <motion.span key={c} style={{ background: c }} initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} transition={{ duration: 0.75, delay: i * 0.08, ease: [0.76, 0, 0.24, 1] }} />
          ))}
        </div>
      )}
      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: first ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </>
  );
}
