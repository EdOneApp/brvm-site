"use client";
/**
 * market.ts : données de marché côté navigateur.
 * Lit les 3 fichiers JSON publics écrits sur Google Drive par le robot
 * GitHub Actions (backend inchangé), les fusionne avec l'instantané embarqué,
 * retire les points sans séance (week-ends, jours fériés réécrits à
 * l'identique) et recalcule les agrégats du marché à partir des vraies données.
 */
import { useEffect, useState } from "react";
import { CONFIG } from "./config";
import seedJson from "@/data/seed.json";

export type ActionPoint = { date: string; cours: number; variation: number; nbTitres?: number; capFlott?: number; capGlob?: number; capGlobPct?: number; volTitres?: number; volValeur?: number; per?: number | null; volValeurPct?: number };
export type BondPoint = { date: string; cours: number; couponCouru?: number; dernierPaiementDate?: string; dernierPaiementValeur?: number };
export type IndexPoint = { date: string; cloturePrec?: number; cloture: number; variation: number; ytd?: number };
export type Series<P> = { nom: string; type?: string; categorie?: string; dateEmission?: string; history: P[]; splits?: { date: string; factor: number }[] };
export type Market = {
  date: string; heure?: string; valeurTransactions: number; capitalisationActions: number; capitalisationObligations?: number;
  nombreSocietes: number; variationCapVeille: number; breadth: { up: number; down: number; flat: number };
};
export type MarketData = {
  source: "drive" | "seed"; updated?: string;
  actions: Record<string, Series<ActionPoint>>;
  obligations: Record<string, Series<BondPoint>>;
  indices: Record<string, Series<IndexPoint>>;
  market: Market;
};

const seed = seedJson as unknown as MarketData;
const CACHE_KEY = "xofa_market_v5";
const TTL = 10 * 60 * 1000;

const isWeekend = (iso: string) => { const d = new Date(iso + "T12:00:00Z").getUTCDay(); return d === 0 || d === 6; };
const KEYS = ["cours", "cloture", "variation", "volTitres", "volValeur", "couponCouru"] as const;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const samePoint = (a: any, b: any) => !!a && !!b && KEYS.every(k => a[k] === b[k]);

function merge<P extends { date: string }>(drive: Record<string, Series<P>> | undefined, base: Record<string, Series<P>>) {
  const out: Record<string, Series<P>> = {};
  new Set([...Object.keys(drive || {}), ...Object.keys(base || {})]).forEach(code => {
    const d = drive?.[code], s = base?.[code], b = d || s;
    if (!b) return;
    const byDate: Record<string, P> = {};
    (s ? s.history : []).forEach(p => (byDate[p.date] = p));
    (d ? d.history : []).forEach(p => (byDate[p.date] = p));
    out[code] = { ...b, history: Object.values(byDate).sort((x, y) => x.date.localeCompare(y.date)) };
  });
  return out;
}
// Le robot date chaque relevé du jour où il tourne. Un relevé fait un samedi ou
// un dimanche contient en réalité la séance du vendredi : on le ramène au
// vendredi s'il manque, sinon on l'ignore.
function weekendToFriday<P extends { date: string }>(series: Record<string, Series<P>>) {
  Object.values(series).forEach(s => {
    const dates = new Set(s.history.map(p => p.date));
    const out: P[] = [];
    s.history.forEach(p => {
      const d = new Date(p.date + "T12:00:00Z"), wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) { out.push(p); return; }
      d.setUTCDate(d.getUTCDate() - (wd === 6 ? 1 : 2));
      const fri = d.toISOString().slice(0, 10);
      if (!dates.has(fri)) { dates.add(fri); out.push({ ...p, date: fri }); }
    });
    s.history = out.sort((a, b) => a.date.localeCompare(b.date));
  });
  return series;
}
// Opérations sur titres (fractionnement, regroupement) : quand le cours saute
// sans que la variation publiée par la BRVM ne le justifie, on ajuste les cours
// antérieurs pour que graphiques et performances restent comparables.
function adjustSplits(actions: Record<string, Series<ActionPoint>>) {
  Object.values(actions).forEach(s => {
    const h = s.history;
    for (let i = h.length - 1; i > 0; i--) {
      const a = h[i - 1], b = h[i];
      if (!a.cours || !b.cours) continue;
      const ratio = b.cours / a.cours, expected = 1 + (b.variation || 0) / 100;
      if ((ratio < 0.6 || ratio > 1.7) && Math.abs(ratio / expected - 1) > 0.3) {
        const f = b.cours / expected / a.cours;
        for (let k = 0; k < i; k++) h[k] = { ...h[k], cours: Math.round(h[k].cours * f * 100) / 100 };
        (s.splits = s.splits || []).push({ date: b.date, factor: f });
      }
    }
  });
  return actions;
}
function nonSessionDates(actions: Record<string, Series<ActionPoint>>) {
  const total: Record<string, number> = {}, dup: Record<string, number> = {};
  Object.values(actions).forEach(s => s.history.forEach((p, i) => {
    total[p.date] = (total[p.date] || 0) + 1;
    if (samePoint(s.history[i - 1], p)) dup[p.date] = (dup[p.date] || 0) + 1;
  }));
  return new Set(Object.keys(total).filter(d => isWeekend(d) || (dup[d] && dup[d] === total[d])));
}
function clean<P extends { date: string }>(series: Record<string, Series<P>>, skip: Set<string>) {
  Object.values(series).forEach(s => { const h = s.history.filter(p => !skip.has(p.date)); s.history = h.length ? h : s.history.slice(-1); });
  return series;
}
export function computeMarket(actions: Record<string, Series<ActionPoint>>, fallback: Market): Market {
  const list = Object.values(actions);
  const date = list.reduce((m, a) => { const d = a.history.at(-1)?.date || ""; return d > m ? d : m; }, "");
  let cap = 0, capPrev = 0, val = 0, up = 0, down = 0, flat = 0;
  list.forEach(a => {
    const l = a.history.at(-1); if (!l) return;
    cap += l.capGlob || 0;
    if (l.date === date) val += l.volValeur || 0;
    const v = l.date === date ? l.variation || 0 : 0;
    if (v > 0) up++; else if (v < 0) down++; else flat++;
    const p = a.history.at(-2);
    capPrev += l.date === date ? (p ? p.capGlob || 0 : (l.capGlob || 0) / (1 + v / 100)) : (l.capGlob || 0);
  });
  return { ...fallback, date: date || fallback.date, capitalisationActions: cap || fallback.capitalisationActions, valeurTransactions: val || fallback.valeurTransactions,
    nombreSocietes: list.length, variationCapVeille: capPrev ? (cap / capPrev - 1) * 100 : fallback.variationCapVeille, breadth: { up, down, flat } };
}

async function fetchDrive(id: string) {
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${CONFIG.DRIVE_API_KEY}`, { cache: "no-store" });
  if (!r.ok) throw new Error(`Drive ${id} → HTTP ${r.status}`);
  return r.json();
}
function fromSeed(err?: unknown): MarketData {
  const base = structuredClone(seed);
  return { ...base, source: "seed", market: computeMarket(base.actions, base.market), ...(err ? { error: String(err) } : {}) };
}

async function load(): Promise<MarketData> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) { const c = JSON.parse(raw); if (Date.now() - c.at < TTL) return c.data; }
  } catch { /* navigation privée */ }
  let data: MarketData;
  try {
    const [a, o, i] = await Promise.all([fetchDrive(CONFIG.FILE_ID_ACTIONS), fetchDrive(CONFIG.FILE_ID_OBLIGATIONS), fetchDrive(CONFIG.FILE_ID_INDICES)]);
    const actions = weekendToFriday(merge<ActionPoint>(a?.series, structuredClone(seed.actions)));
    const skip = nonSessionDates(actions);
    clean(actions, skip);
    adjustSplits(actions);
    const obligations = clean(weekendToFriday(merge<BondPoint>(o?.series, structuredClone(seed.obligations))), skip);
    const indices = clean(weekendToFriday(merge<IndexPoint>(i?.series, structuredClone(seed.indices))), skip);
    const updated = [a, o, i].map(d => d?.updated).filter(Boolean).sort().pop();
    data = { source: "drive", updated, actions, obligations, indices, market: computeMarket(actions, seed.market) };
  } catch (e) {
    console.warn("[Xofa] Drive indisponible, repli sur l'instantané embarqué.", e);
    data = fromSeed(e);
  }
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* quota */ }
  return data;
}

let promise: Promise<MarketData> | null = null;
let cached: MarketData | null = null;
export function getMarket() {
  if (!promise) promise = load().then(d => (cached = d));
  return promise;
}
export function useMarket() {
  const [data, setData] = useState<MarketData | null>(cached);
  useEffect(() => { let on = true; getMarket().then(d => on && setData(d)); return () => { on = false; }; }, []);
  return data;
}
/** Données embarquées (pour le rendu statique initial des pages). */
export const SEED = seed;
