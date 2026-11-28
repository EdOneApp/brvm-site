"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMarket } from "@/lib/market";
import { Banner, PageHero, Reveal, Skeleton } from "@/components/ui";
import MultiLine from "@/components/charts/MultiLine";
import { fmtDate, fmtFCFA, fmtNum, fmtPct, niceName, pctClass } from "@/lib/format";

const Illus = () => <span className="illustratif">Simulation illustrative</span>;
const num = (v: string) => { const n = parseFloat(v.replace(/\s/g, "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
function Field({ label, value, onChange, hint, suffix }: { label: string; value: string; onChange: (v: string) => void; hint?: string; suffix?: string }) {
  return <div className="field"><label>{label}{suffix ? ` (${suffix})` : ""}</label><input inputMode="decimal" value={value} onChange={e => onChange(e.target.value)} />{hint && <span className="hint">{hint}</span>}</div>;
}

function Retro() {
  const d = useMarket(); const sp = useSearchParams();
  const [code, setCode] = useState("SNTS"); const [amount, setAmount] = useState("500000"); const [fee, setFee] = useState("0"); const [start, setStart] = useState("");
  useEffect(() => { const c = sp.get("code"); if (c) setCode(c); }, [sp]);
  const s = d?.actions[code];
  const dates = s ? s.history.map(p => p.date) : [];
  useEffect(() => { if (dates.length && (!start || !dates.includes(start))) setStart(dates[0]); }, [code, dates.length]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <Skeleton h={400} />;
  const all = Object.keys(d.actions).sort();
  const h = s ? s.history.filter(p => p.date >= start) : [];
  const p0 = h[0]?.cours || 0, p1 = h.at(-1)?.cours || 0;
  const invest = num(amount), net = invest * (1 - num(fee) / 100);
  const qty = p0 ? Math.floor(net / p0) : 0, rest = net - qty * p0, now = qty * p1 + rest;
  const gain = invest ? (now / invest - 1) * 100 : 0;
  const ci = d.indices.BRVMC?.history.filter(p => p.date >= start) || [];
  const idxPerf = ci.length > 1 ? (ci.at(-1)!.cloture / ci[0].cloture - 1) * 100 : null;
  const lines = [{ name: code, color: "#1fa37a", points: h.map(p => ({ date: p.date, value: qty * p.cours + rest })) }];
  return (
    <div className="sim-grid">
      <div className="card">
        <div className="field"><label>Action</label><select value={code} onChange={e => setCode(e.target.value)}>{all.map(c => <option key={c} value={c}>{c} · {niceName(d.actions[c].nom)}</option>)}</select></div>
        <div className="field"><label>Date d&apos;achat (séance historisée)</label><select value={start} onChange={e => setStart(e.target.value)}>{dates.slice(0, -1).map(x => <option key={x} value={x}>{fmtDate(x)}</option>)}</select></div>
        <Field label="Montant investi" suffix="FCFA" value={amount} onChange={setAmount} />
        <Field label="Frais d'achat" suffix="%" value={fee} onChange={setFee} hint="Mettez le barème de votre SGI : il varie d'une SGI à l'autre." />
      </div>
      <div>
        <div className="card">
          <Illus />
          <div className="k-label" style={{ marginTop: 16 }}>Valeur à la dernière séance ({fmtDate(h.at(-1)?.date)})</div>
          <div className="result-big">{fmtFCFA(now)}</div>
          <div className={pctClass(gain)} style={{ fontFamily: "var(--f-mono)" }}>{fmtPct(gain)} · {fmtFCFA(now - invest)}</div>
          <div className="grid-3" style={{ marginTop: 18, gap: 12 }}>
            <div><div className="k-label">Titres achetés</div><div className="big-num" style={{ fontSize: "1.2rem" }}>{fmtNum(qty)}</div><div className="muted" style={{ fontSize: ".76rem" }}>à {fmtNum(p0)} FCFA</div></div>
            <div><div className="k-label">Cours actuel</div><div className="big-num" style={{ fontSize: "1.2rem" }}>{fmtNum(p1)}</div></div>
            <div><div className="k-label">BRVM Composite sur la période</div><div className={`big-num ${pctClass(idxPerf)}`} style={{ fontSize: "1.2rem" }}>{fmtPct(idxPerf)}</div></div>
          </div>
        </div>
        <div className="chart-shell" style={{ marginTop: 16 }}><MultiLine lines={lines} rebase={false} decimals={0} height={300} /></div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Calcul sur les cours de clôture historisés par Xofa, hors dividendes, frais de garde, fiscalité et frais de vente. Les performances passées ne préjugent pas des performances futures.</p>
      </div>
    </div>
  );
}

function Epargne() {
  const [init, setInit] = useState("200000"); const [month, setMonth] = useState("50000"); const [rate, setRate] = useState("6"); const [years, setYears] = useState("10"); const [fees, setFees] = useState("1");
  const r = useMemo(() => {
    const n = Math.max(1, Math.min(50, Math.round(num(years)))), m = (num(rate) - num(fees)) / 100 / 12;
    let cap = num(init), paid = num(init); const pts: { y: number; cap: number; paid: number }[] = [{ y: 0, cap, paid }];
    for (let k = 1; k <= n * 12; k++) { cap = cap * (1 + m) + num(month); paid += num(month); if (k % 12 === 0) pts.push({ y: k / 12, cap, paid }); }
    return { pts, cap, paid, n };
  }, [init, month, rate, years, fees]);
  const W = 720, H = 280, pad = 40, max = Math.max(...r.pts.map(p => p.cap), 1);
  const x = (y: number) => pad + (y / r.n) * (W - pad * 2), y = (v: number) => H - pad - (v / max) * (H - pad * 2);
  const path = (k: "cap" | "paid") => r.pts.map((p, i) => `${i ? "L" : "M"}${x(p.y)},${y(p[k])}`).join(" ");
  return (
    <div className="sim-grid">
      <div className="card">
        <Field label="Versement initial" suffix="FCFA" value={init} onChange={setInit} />
        <Field label="Versement mensuel" suffix="FCFA" value={month} onChange={setMonth} />
        <Field label="Rendement annuel supposé" suffix="%" value={rate} onChange={setRate} hint="Une hypothèse que vous choisissez, pas une prévision. Testez plusieurs valeurs, y compris basses." />
        <Field label="Frais annuels supposés" suffix="%" value={fees} onChange={setFees} hint="Frais de gestion ou de garde, selon votre SGI ou votre fonds." />
        <Field label="Durée" suffix="années" value={years} onChange={setYears} />
      </div>
      <div>
        <div className="card">
          <Illus />
          <div className="k-label" style={{ marginTop: 16 }}>Capital estimé au bout de {r.n} ans</div>
          <div className="result-big">{fmtFCFA(r.cap)}</div>
          <div className="dim mono">dont {fmtFCFA(r.paid)} versés et {fmtFCFA(r.cap - r.paid)} d&apos;intérêts composés</div>
          <div className="stack-bar"><span style={{ width: `${(r.paid / r.cap) * 100}%`, background: "var(--indigo)" }} /><span style={{ width: `${(1 - r.paid / r.cap) * 100}%`, background: "var(--kola)" }} /></div>
          <div className="legend-dots"><span><i style={{ background: "var(--indigo)" }} />Versements</span><span><i style={{ background: "var(--kola)" }} />Gains supposés</span></div>
        </div>
        <div className="chart-shell" style={{ marginTop: 16 }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }} role="img" aria-label="Évolution du capital">
            <defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8b36a" stopOpacity=".35" /><stop offset="1" stopColor="#d8b36a" stopOpacity="0" /></linearGradient></defs>
            {[0, .25, .5, .75, 1].map(t => <g key={t}><line x1={pad} x2={W - pad} y1={y(max * t)} y2={y(max * t)} stroke="rgba(232,240,235,.06)" /><text x={pad - 6} y={y(max * t) + 3} textAnchor="end" fill="var(--muted)" style={{ font: "500 9px var(--f-mono)" }}>{fmtNum(max * t / 1e6, 1)} M</text></g>)}
            <path d={`${path("cap")} L${x(r.n)},${H - pad} L${x(0)},${H - pad} Z`} fill="url(#gk)" />
            <path d={path("cap")} fill="none" stroke="#d8b36a" strokeWidth="2.4" />
            <path d={path("paid")} fill="none" stroke="#1fa37a" strokeWidth="2" strokeDasharray="5 4" />
            {r.pts.filter((_, i) => i % Math.ceil(r.n / 10) === 0 || i === r.pts.length - 1).map(p => <text key={p.y} x={x(p.y)} y={H - pad + 16} textAnchor="middle" fill="var(--muted)" style={{ font: "500 9px var(--f-mono)" }}>an {p.y}</text>)}
          </svg>
        </div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Calcul à rendement constant, capitalisation mensuelle, hors fiscalité. Dans la réalité, les rendements varient chaque année et peuvent être négatifs.</p>
      </div>
    </div>
  );
}

function Obligation() {
  const [qty, setQty] = useState("100"); const [nominal, setNominal] = useState("10000"); const [coupon, setCoupon] = useState("6,5"); const [years, setYears] = useState("5"); const [tax, setTax] = useState("0"); const [mode, setMode] = useState<"fine" | "constant">("fine");
  const rows = useMemo(() => {
    const n = Math.max(1, Math.min(30, Math.round(num(years)))), cap0 = num(qty) * num(nominal), c = num(coupon) / 100, t = num(tax) / 100;
    let crd = cap0; const out: { an: number; crd: number; interet: number; net: number; amort: number }[] = [];
    for (let k = 1; k <= n; k++) { const i = crd * c, a = mode === "fine" ? (k === n ? crd : 0) : cap0 / n; out.push({ an: k, crd, interet: i, net: i * (1 - t), amort: a }); crd -= a; }
    return { out, cap0 };
  }, [qty, nominal, coupon, years, tax, mode]);
  const totNet = rows.out.reduce((s, r) => s + r.net, 0);
  return (
    <div className="sim-grid" id="obligation">
      <div className="card">
        <Field label="Nombre d'obligations" value={qty} onChange={setQty} />
        <Field label="Valeur nominale" suffix="FCFA" value={nominal} onChange={setNominal} hint="Souvent 10 000 FCFA à la BRVM." />
        <Field label="Taux du coupon" suffix="%" value={coupon} onChange={setCoupon} />
        <Field label="Durée" suffix="années" value={years} onChange={setYears} />
        <Field label="Retenue fiscale sur les intérêts" suffix="%" value={tax} onChange={setTax} hint="Elle dépend du pays de l'émetteur et de l'emprunt : consultez la note d'information." />
        <div className="field"><label>Remboursement du capital</label><div className="seg"><button className={mode === "fine" ? "active" : ""} onClick={() => setMode("fine")}>In fine</button><button className={mode === "constant" ? "active" : ""} onClick={() => setMode("constant")}>Amortissement constant</button></div></div>
      </div>
      <div>
        <div className="card">
          <Illus />
          <div className="k-label" style={{ marginTop: 16 }}>Intérêts nets perçus sur la durée</div>
          <div className="result-big">{fmtFCFA(totNet)}</div>
          <div className="dim mono">pour {fmtFCFA(rows.cap0)} prêtés, remboursés intégralement à l&apos;échéance ou au fil de l&apos;eau</div>
        </div>
        <div className="table-shell" style={{ marginTop: 16 }}>
          <table className="data"><thead><tr><th>Année</th><th className="num">Capital restant dû</th><th className="num">Coupon brut</th><th className="num">Coupon net</th><th className="num">Capital remboursé</th></tr></thead>
            <tbody>{rows.out.map(r => <tr key={r.an} style={{ cursor: "default" }}><td>An {r.an}</td><td className="num">{fmtNum(r.crd)}</td><td className="num">{fmtNum(r.interet)}</td><td className="num up">{fmtNum(r.net)}</td><td className="num">{fmtNum(r.amort)}</td></tr>)}</tbody></table>
        </div>
        <p className="muted" style={{ fontSize: ".8rem", marginTop: 10 }}>Modèle simplifié : un coupon annuel, sans différé d&apos;amortissement ni risque de défaut. Les vrais emprunts peuvent avoir des coupons semestriels, des différés et des clauses particulières : seule la note d&apos;information fait foi.</p>
      </div>
    </div>
  );
}

export default function Simulateur() {
  const [tab, setTab] = useState<"retro" | "epargne" | "obligation">("retro");
  useEffect(() => { if (location.hash === "#obligation") setTab("obligation"); if (location.hash === "#epargne") setTab("epargne"); }, []);
  return (
    <>
      <PageHero eyebrow="Simulations illustratives" title="Le simulateur" lead={<>Rejouez un placement sur l&apos;historique réel d&apos;une action, projetez une épargne régulière, ou calculez les coupons d&apos;une obligation. Ces calculs aident à comprendre les mécanismes : <strong>ce ne sont ni des prévisions, ni des promesses de gain</strong>.</>} />
      <Banner kind="warn" icon="!">Toutes les simulations de cette page sont illustratives. Elles ignorent une partie des frais, la fiscalité réelle et les aléas du marché. Pour un projet réel, faites-vous accompagner par une <Link href="/sgi">SGI agréée</Link>.</Banner>
      <div className="tabs" role="tablist">
        {([["retro", "Si j'avais investi…"], ["epargne", "Épargne régulière"], ["obligation", "Obligation et coupons"]] as const).map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "active" : ""} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      <Reveal>{tab === "retro" ? <Retro /> : tab === "epargne" ? <Epargne /> : <Obligation />}</Reveal>
    </>
  );
}
