"use client";
import { useEffect, useRef } from "react";

export default function Spark({ values, h = 28, color, className = "spark" }: { values: number[]; h?: number; color?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv || values.length < 2) return;
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth || 90, H = h;
      cv.width = W * dpr; cv.height = H * dpr;
      const ctx = cv.getContext("2d")!; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const min = Math.min(...values), max = Math.max(...values), sp = max - min || 1;
      const c = color || (values[values.length - 1] >= values[0] ? "#2fdc8f" : "#ff5a74");
      const x = (i: number) => 1 + (i / (values.length - 1)) * (W - 2), y = (v: number) => H - 2 - ((v - min) / sp) * (H - 4);
      ctx.beginPath(); values.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
      ctx.lineTo(W - 1, H); ctx.lineTo(1, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c + "40"); g.addColorStop(1, c + "00"); ctx.fillStyle = g; ctx.fill();
    };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(cv);
    return () => ro.disconnect();
  }, [values, h, color]);
  return <canvas ref={ref} className={className} style={{ height: h, width: "100%" }} aria-hidden="true" />;
}
