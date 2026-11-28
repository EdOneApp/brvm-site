"use client";
import { useEffect, useRef } from "react";
/** Curseur doré qui grossit sur les éléments cliquables (souris uniquement). */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const lab = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const t = (e.target as HTMLElement).closest?.("a,button,[data-cursor],select,input,canvas,tr[onclick]") as HTMLElement | null;
      el.classList.toggle("big", !!t);
      if (lab.current) lab.current.textContent = t?.dataset.cursor || (t?.tagName === "CANVAS" ? "Explorer" : "");
    };
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; el.style.transform = `translate3d(${cx}px,${cy}px,0)`; raf = requestAnimationFrame(loop); };
    addEventListener("pointermove", move, { passive: true }); raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);
  return <div ref={ref} className="xo-cursor" aria-hidden="true"><i /><b ref={lab} /></div>;
}
