import type { ActionPoint, Series } from "./market";
import { perf } from "./analytics";

/**
 * Moteur « Bons plans » : score indicatif sur 100, méthode publique.
 * Dès 10 séances d'historique, le score intègre la tendance sur 20 séances
 * et une liquidité moyenne (plus robuste qu'un seul jour). Sinon, il retombe
 * sur la méthode d'origine du site (PER 50 %, jour 30 %, liquidité 20 %).
 */
const clamp = (v: number) => Math.max(0, Math.min(100, v));
export type Score = ReturnType<typeof computeScore>;
export function computeScore(a: Series<ActionPoint>) {
  const h = a.history, l = h[h.length - 1];
  const per = l.per;
  let scoreVal = 50;
  if (per !== null && per !== undefined && per > 0) scoreVal = clamp(100 - ((per - 5) / (40 - 5)) * 100);
  const v = l.variation ?? 0;
  const scoreMomentum = clamp(((v + 5) / 10) * 100);
  const win = h.slice(-20);
  const liq = win.reduce((s, p) => s + (p.volValeurPct ?? 0), 0) / win.length;
  const scoreLiquidite = clamp((liq / 8) * 100);
  const rich = h.length >= 10;
  const tendance = rich ? perf(h, "cours", 20) : null;
  const scoreTendance = tendance === null ? 50 : clamp(((tendance + 10) / 20) * 100);
  const w = rich ? { val: 0.45, tend: 0.25, mom: 0.1, liq: 0.2 } : { val: 0.5, tend: 0, mom: 0.3, liq: 0.2 };
  const score = scoreVal * w.val + scoreTendance * w.tend + scoreMomentum * w.mom + scoreLiquidite * w.liq;
  return {
    score: Math.round(score), scoreVal: Math.round(scoreVal), scoreTendance: Math.round(scoreTendance),
    scoreMomentum: Math.round(scoreMomentum), scoreLiquidite: Math.round(scoreLiquidite),
    per, variation: v, liq, tendance, w, rich,
  };
}
