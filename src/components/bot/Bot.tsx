"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import KauriBot from "./KauriBot";
import { answer, STARTERS, type Reply } from "./brain";
import { getMarket, type MarketData } from "@/lib/market";

type Msg = { from: "bot" | "me"; reply: Reply };
const greet: Reply = { text: "Bonjour ! Je suis Kauri, le robot de Xofa. Posez-moi vos questions sur la BRVM : un cours, la séance du jour, une société, un terme technique, une SGI, ou comment débuter.", chips: STARTERS };
const KEY = "xofa-bot";

export default function Bot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", reply: greet }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [teaser, setTeaser] = useState(false);
  const data = useRef<MarketData | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const restored = useRef(false);

  useEffect(() => {
    getMarket().then(d => (data.current = d));
    try { const s = sessionStorage.getItem(KEY); if (s) setMsgs(JSON.parse(s)); } catch {}
    restored.current = true;
    let seen = false; try { seen = sessionStorage.getItem(KEY + "-t") === "1"; } catch {}
    const t = seen ? 0 : window.setTimeout(() => { setTeaser(true); try { sessionStorage.setItem(KEY + "-t", "1"); } catch {} }, 9000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (restored.current) try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch {}
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    const id = setTimeout(() => field.current?.focus(), 300);
    return () => { window.removeEventListener("keydown", k); clearTimeout(id); };
  }, [open]);

  function ask(text: string) {
    const clean = text.trim();
    if (!clean || typing) return;
    setMsgs(m => [...m, { from: "me", reply: { text: clean } }]);
    setInput(""); setTyping(true);
    const go = () => {
      const r = answer(clean, data.current);
      setTimeout(() => { setTyping(false); setMsgs(m => [...m, { from: "bot", reply: r }]); }, 380 + Math.min(900, r.text.length * 4));
    };
    if (data.current) go(); else getMarket().then(d => { data.current = d; go(); });
  }
  const last = msgs[msgs.length - 1];

  return (
    <div className={`kb${open ? " is-open" : ""}`}>
      {teaser && !open && (
        <button className="kb-teaser" onClick={() => { setOpen(true); setTeaser(false); }}>Une question sur la BRVM ? <strong>Demandez à Kauri.</strong>
          <span role="button" aria-label="Masquer" onClick={e => { e.stopPropagation(); setTeaser(false); }}>✕</span>
        </button>
      )}
      <button className="kb-launcher" aria-expanded={open} aria-controls="kb-panel" aria-label={open ? "Fermer l'assistant" : "Discuter avec Kauri, l'assistant de Xofa"} onClick={() => { setOpen(!open); setTeaser(false); }}>
        <KauriBot mood={open ? "happy" : "idle"} /><i aria-hidden="true" />
      </button>
      <section id="kb-panel" className="kb-panel" role="dialog" aria-label="Assistant Kauri" aria-hidden={!open} {...(!open ? { inert: true } : {})}>
        <header className="kb-head">
          <div className="av"><KauriBot mood={typing ? "talk" : "happy"} /></div>
          <div><strong>Kauri</strong><small>{typing ? "écrit…" : "L'assistant de Xofa · données BRVM"}</small></div>
          <div className="x">
            <button aria-label="Nouvelle conversation" title="Nouvelle conversation" onClick={() => setMsgs([{ from: "bot", reply: greet }])}>↺</button>
            <button aria-label="Fermer" onClick={() => setOpen(false)}>✕</button>
          </div>
        </header>
        <div className="kb-list" ref={list} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`kb-msg ${m.from}`}>
              {m.reply.text}
              {m.reply.rows && m.reply.rows.length > 0 && (
                <div className="quote">{m.reply.rows.map((r, k) => <Row key={k} r={r} />)}</div>
              )}
              {m.reply.links && (
                <div className="links">{m.reply.links.map(l => l.external
                  ? <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}<span>↗</span></a>
                  : <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}<span>→</span></Link>)}</div>
              )}
            </div>
          ))}
          {typing && <div className="kb-typing" aria-label="Kauri écrit"><span /><span /><span /></div>}
        </div>
        {!typing && last.from === "bot" && last.reply.chips && (
          <div className="kb-chips">{last.reply.chips.map(c => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>
        )}
        <form className="kb-form" onSubmit={e => { e.preventDefault(); ask(input); }}>
          <input ref={field} value={input} onChange={e => setInput(e.target.value)} placeholder="Ex. : cours de Sonatel, c'est quoi un FCP ?" aria-label="Votre question" maxLength={300} />
          <button type="submit" aria-label="Envoyer">↑</button>
        </form>
        <div className="kb-foot">Réponses automatiques à partir des données publiques. Aucun conseil en investissement.</div>
      </section>
    </div>
  );
}
function Row({ r }: { r: [string, string, string] }) {
  const cls = r[2].startsWith("+") ? "up" : r[2].startsWith("-") ? "down" : "";
  return <><span>{r[0]}</span><span className="r">{r[1]}</span><span className={`r ${cls}`}>{r[2]}</span></>;
}
