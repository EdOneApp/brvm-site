import type { ActionPoint, MarketData, Series } from "./market";

export const last = <P,>(s: Series<P>) => s.history[s.history.length - 1];

/** Variation en % sur les N dernières séances ("all" = depuis le début de l'historique). */
export function perf<P extends Record<string, unknown>>(h: P[], field: keyof P, sessions: number | "all") {
  if (!h || h.length < 2) return null;
  const end = h[h.length - 1][field] as number;
  const start = h[sessions === "all" ? 0 : Math.max(0, h.length - 1 - sessions)][field] as number;
  if (!start || end === undefined || end === null) return null;
  return (end / start - 1) * 100;
}
/** Volatilité annualisée en % (écart-type des rendements log quotidiens × √250). */
export function volatility<P extends Record<string, unknown>>(h: P[], field: keyof P) {
  if (!h || h.length < 6) return null;
  const r: number[] = [];
  for (let i = 1; i < h.length; i++) { const a = h[i - 1][field] as number, b = h[i][field] as number; if (a && b) r.push(Math.log(b / a)); }
  if (r.length < 5) return null;
  const m = r.reduce((s, x) => s + x, 0) / r.length;
  return Math.sqrt(r.reduce((s, x) => s + (x - m) ** 2, 0) / (r.length - 1)) * Math.sqrt(250) * 100;
}
/** Moyenne mobile simple. */
export function sma(values: number[], n: number) {
  return values.map((_, i) => (i < n - 1 ? null : values.slice(i - n + 1, i + 1).reduce((s, x) => s + x, 0) / n));
}
/** RSI de Wilder sur n séances. */
export function rsi(values: number[], n = 14) {
  if (values.length <= n) return null;
  let g = 0, l = 0;
  for (let i = 1; i <= n; i++) { const d = values[i] - values[i - 1]; if (d > 0) g += d; else l -= d; }
  g /= n; l /= n;
  for (let i = n + 1; i < values.length; i++) { const d = values[i] - values[i - 1]; g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n; }
  return l === 0 ? 100 : 100 - 100 / (1 + g / l);
}
/** Plus forte baisse depuis un sommet (en %). */
export function maxDrawdown(values: number[]) {
  let peak = -Infinity, mdd = 0;
  values.forEach(v => { peak = Math.max(peak, v); mdd = Math.min(mdd, (v / peak - 1) * 100); });
  return mdd;
}
/** Bêta et corrélation d'une action face au BRVM Composite, sur les dates communes. */
export function betaVsIndex(stock: ActionPoint[], index: { date: string; cloture: number }[]) {
  const idx = new Map(index.map(p => [p.date, p.cloture]));
  const pts = stock.filter(p => idx.has(p.date));
  if (pts.length < 15) return null;
  const rs: number[] = [], ri: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], ia = idx.get(a.date)!, ib = idx.get(b.date)!;
    if (a.cours && b.cours && ia && ib) { rs.push(b.cours / a.cours - 1); ri.push(ib / ia - 1); }
  }
  const n = rs.length, ms = rs.reduce((s, x) => s + x, 0) / n, mi = ri.reduce((s, x) => s + x, 0) / n;
  let cov = 0, vi = 0, vs = 0;
  for (let k = 0; k < n; k++) { cov += (rs[k] - ms) * (ri[k] - mi); vi += (ri[k] - mi) ** 2; vs += (rs[k] - ms) ** 2; }
  return { beta: vi ? cov / vi : null, corr: vi && vs ? cov / Math.sqrt(vi * vs) : null, n };
}
/** Rendement du dividende (en %), quand un dividende net connu est fourni. */
export const dividendYield = (div: number | undefined, cours: number) => (div && cours ? (div / cours) * 100 : null);

export function actionsList(d: MarketData) {
  return Object.entries(d.actions).map(([code, s]) => ({ code, ...s }));
}
export function sessionDates(d: MarketData) {
  const c = d.indices.BRVMC;
  return c ? c.history.map(p => p.date) : [];
}
