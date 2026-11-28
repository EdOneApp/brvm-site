/**
 * app.js : utilitaires partagés par toutes les pages de Xofa.
 * Formatage, ticker, graphiques canvas interactifs, tri et filtre de
 * tableaux, performances et moteur de score « Bons plans ».
 * Aucune dépendance externe.
 */
const BRVM = (function () {
  document.documentElement.classList.add("js");
  const NF = {};
  const nf = d => NF[d] || (NF[d] = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const bad = n => n === null || n === undefined || Number.isNaN(n);

  /* ---------------------------- Formatage ---------------------------- */
  function fmtNum(n, decimals = 0) { return bad(n) ? "—" : nf(decimals).format(n); }
  function fmtFCFA(n, { decimals = 0 } = {}) { return bad(n) ? "—" : nf(decimals).format(n) + " FCFA"; }
  function fmtPct(n, decimals = 2) {
    if (bad(n)) return "—";
    return `${n > 0 ? "+" : ""}${n.toFixed(decimals).replace(".", ",")} %`;
  }
  // 1 234 567 890 -> « 1,23 Md FCFA »
  function fmtCompact(n, unit = " FCFA") {
    if (bad(n)) return "—";
    const a = Math.abs(n);
    if (a >= 1e12) return fmtNum(n / 1e12, 2) + " Bn" + unit;
    if (a >= 1e9) return fmtNum(n / 1e9, 2) + " Md" + unit;
    if (a >= 1e6) return fmtNum(n / 1e6, 1) + " M" + unit;
    return fmtNum(n) + unit;
  }
  function pctClass(n) { return bad(n) || n === 0 ? "nul" : n > 0 ? "up" : "down"; }
  function tagClass(n) { return bad(n) || n === 0 ? "tag-nul" : n > 0 ? "tag-up" : "tag-down"; }
  function arrow(n) { return bad(n) || n === 0 ? "→" : n > 0 ? "▲" : "▼"; }
  function parseDateFR(d) { if (!d) return null; const [dd, mm, yyyy] = d.split("/").map(Number); return new Date(yyyy, mm - 1, dd); }
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  function isoDate(iso) { return new Date(iso + "T12:00:00Z"); }
  function fmtDate(iso, long = false) {
    if (!iso) return "—";
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) return iso;
    const d = isoDate(iso);
    return long ? `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS_L[d.getUTCMonth()]} ${d.getUTCFullYear()}` : `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  }
  function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
  // Noms brvm.org en capitales : « BANK OF AFRICA COTE D'IVOIRE » -> « Bank of Africa Côte d'Ivoire »
  const SMALL = new Set(["of", "de", "du", "des", "la", "le", "et", "pour", "l", "d", "en"]);
  function niceName(s) {
    if (!s) return "";
    if (s !== s.toUpperCase()) return s.replace(/\s+/g, " ").trim();
    const keep = new Set(["CIE", "SAPH", "SOGB", "SITAB", "SODE", "SICOR", "SMB", "NSIA", "BICI", "SIB", "CFAO", "SAFCA", "NEI-CEDA", "SETAO", "SIEM", "BOA", "II"]);
    return s.replace(/\s+/g, " ").trim().toLowerCase().split(" ").map((w, i) => {
      const up = w.toUpperCase();
      if (keep.has(up)) return up;
      if (i > 0 && SMALL.has(w)) return w;
      return w.replace(/(^|[-'’])(\p{L})/gu, (m, p, c) => p + c.toUpperCase());
    }).join(" ").replace(/Cote D['’]ivoire/i, "Côte d'Ivoire").replace(/ D['’]/g, " d'").replace(/Benin\b/, "Bénin").replace(/Senegal\b/, "Sénégal").replace(/ L['’]i/g, " l'I");
  }

  /* ------------------------------ Données ------------------------------ */
  const asArray = obj => Object.entries(obj).map(([code, v]) => ({ code, ...v }));
  function actionsAsArray(data) { return asArray(data.actions); }
  function obligationsAsArray(data) { return asArray(data.obligations); }
  function indicesAsArray(data) { return asArray(data.indices); }
  const last = e => e.history[e.history.length - 1];
  function societe(code) { return (window.XOFA_SOCIETES && window.XOFA_SOCIETES[code]) || null; }
  function obligationType(code) {
    if (/^(EO|TP|SUK)/.test(code)) return "État / Trésor public";
    if (/^F/.test(code)) return "Titrisation (FCTC) / Privée";
    return "Institution régionale / Privée";
  }
  // Variation en % sur les N dernières séances (ou depuis le début de l'historique)
  function perf(history, field, sessions) {
    if (!history || history.length < 2) return null;
    const end = history[history.length - 1][field];
    const startIdx = sessions === "all" ? 0 : Math.max(0, history.length - 1 - sessions);
    const start = history[startIdx][field];
    if (!start || bad(end)) return null;
    return (end / start - 1) * 100;
  }
  // Volatilité annualisée (écart-type des variations quotidiennes × √250)
  function volatility(history, field) {
    if (!history || history.length < 6) return null;
    const r = [];
    for (let i = 1; i < history.length; i++) {
      const a = history[i - 1][field], b = history[i][field];
      if (a && b) r.push(Math.log(b / a));
    }
    if (r.length < 5) return null;
    const m = r.reduce((s, x) => s + x, 0) / r.length;
    const v = r.reduce((s, x) => s + (x - m) ** 2, 0) / (r.length - 1);
    return Math.sqrt(v) * Math.sqrt(250) * 100;
  }
  const IDX = { BRVMC: "BRVM Composite", BRVM30: "BRVM 30", BRVMPRESTIGE: "BRVM Prestige", BRVMPRINCIPAL: "BRVM Principal",
    SECT_CDB: "Consommation de base", SECT_CD: "Consommation discrétionnaire", SECT_ENE: "Énergie", SECT_IND: "Industriels",
    SECT_SF: "Services financiers", SECT_SP: "Services publics", SECT_TEL: "Télécommunications", TR_COMPOSITE: "Composite Total Return" };
  function indexName(code, nom) { return IDX[code] || niceName((nom || code).replace(/^BRVM\s*[-–]\s*/, "")); }
  function daysSince(iso) { return iso ? Math.floor((Date.now() - isoDate(iso).getTime()) / 864e5) : null; }

  /* ------------------------------ Ticker ------------------------------ */
  function renderTicker(containerEl, actions) {
    if (!containerEl) return;
    const items = actions.map(a => {
      const l = last(a);
      return `<a class="ticker-item" href="detail.html?type=action&code=${a.code}"><span class="code">${a.code}</span><span class="num">${fmtNum(l.cours)}</span><span class="${pctClass(l.variation)} num">${arrow(l.variation)} ${fmtPct(l.variation)}</span></a>`;
    }).join("");
    containerEl.innerHTML = `<div class="ticker-track">${items}${items}</div>`;
  }

  /* ------------------------------ Graphiques ------------------------------ */
  function prepCanvas(canvas, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.max(canvas.getBoundingClientRect().width || canvas.parentElement.clientWidth, 120);
    const H = height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = "100%"; canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    return { ctx, W, H };
  }
  function hexA(hex, a) {
    const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }

  // Courbe principale, interactive (survol : date + valeur). points = [{date, value}]
  function drawLineChart(canvas, points, { color = "#7b6dff", fill = true, height = 260, fmt = v => fmtNum(v, 2), tip = null } = {}) {
    if (!canvas || !points || !points.length) return;
    const { ctx, W, H } = prepCanvas(canvas, height);
    const pad = { l: 8, r: 58, t: 16, b: 26 };
    const vals = points.map(p => p.value);
    let min = Math.min(...vals), max = Math.max(...vals);
    if (min === max) { min -= Math.abs(min) * .02 || 1; max += Math.abs(max) * .02 || 1; }
    const span = max - min; min -= span * .08; max += span * .08;
    const x = i => pad.l + (i / Math.max(points.length - 1, 1)) * (W - pad.l - pad.r);
    const y = v => H - pad.b - ((v - min) / (max - min)) * (H - pad.t - pad.b);

    ctx.font = "500 10.5px 'Geist Mono', monospace";
    for (let i = 0; i <= 4; i++) {
      const v = min + ((max - min) * i) / 4, yy = y(v);
      ctx.strokeStyle = "rgba(236,232,255,.06)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W - pad.r, yy); ctx.stroke();
      ctx.fillStyle = "rgba(176,177,198,.7)"; ctx.textAlign = "left";
      ctx.fillText(fmtNum(v, max - min < 20 ? 2 : 0), W - pad.r + 8, yy + 3.5);
    }
    if (fill && points.length > 1) {
      const g = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
      g.addColorStop(0, hexA(color, .32)); g.addColorStop(1, hexA(color, 0));
      ctx.beginPath(); ctx.moveTo(x(0), y(points[0].value));
      points.forEach((p, i) => ctx.lineTo(x(i), y(p.value)));
      ctx.lineTo(x(points.length - 1), H - pad.b); ctx.lineTo(x(0), H - pad.b); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.beginPath();
    points.forEach((p, i) => i ? ctx.lineTo(x(i), y(p.value)) : ctx.moveTo(x(i), y(p.value)));
    ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.shadowColor = hexA(color, .6); ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0;
    const lx = x(points.length - 1), ly = y(points[points.length - 1].value);
    ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.fillStyle = "rgba(118,122,149,.95)";
    ctx.textAlign = "left"; ctx.fillText(fmtDate(points[0].date), pad.l, H - 7);
    if (points.length > 1) { ctx.textAlign = "right"; ctx.fillText(fmtDate(points[points.length - 1].date), W - pad.r, H - 7); }
    ctx.textAlign = "left";

    if (tip && !canvas._bound) {
      canvas._bound = true;
      const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
      canvas._snap = snap;
      const move = ev => {
        const st = canvas._state; if (!st) return;
        const r = canvas.getBoundingClientRect();
        const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
        const i = Math.round(((px - st.pad.l) / (st.W - st.pad.l - st.pad.r)) * (st.points.length - 1));
        const k = Math.max(0, Math.min(st.points.length - 1, i));
        const p = st.points[k];
        const c = canvas.getContext("2d");
        const dpr = canvas.width / st.W;
        c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(canvas._snap, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const xx = st.x(k), yy = st.y(p.value);
        c.strokeStyle = "rgba(236,232,255,.25)"; c.setLineDash([3, 4]);
        c.beginPath(); c.moveTo(xx, st.pad.t); c.lineTo(xx, st.H - st.pad.b); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(xx, yy, 5, 0, Math.PI * 2); c.fillStyle = st.color; c.fill();
        c.lineWidth = 2; c.strokeStyle = "#fff"; c.stroke();
        tip.innerHTML = `${fmtDate(p.date)}<br><b>${st.fmt(p.value)}</b>`;
        tip.style.left = (canvas.offsetLeft + xx) + "px"; tip.style.top = (canvas.offsetTop + yy) + "px";
        tip.classList.add("show");
      };
      const leave = () => {
        tip.classList.remove("show");
        const st = canvas._state; if (!st) return;
        const c = canvas.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(canvas._snap, 0, 0);
      };
      canvas.addEventListener("mousemove", move);
      canvas.addEventListener("touchmove", move, { passive: true });
      canvas.addEventListener("mouseleave", leave);
      canvas.addEventListener("touchend", leave);
    }
    canvas._snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas._state = { points, x, y, pad, W, H, color, fmt };
  }

  function sparkline(canvas, values, { color = null, height = 28 } = {}) {
    if (!canvas || !values || values.length < 2) return;
    const { ctx, W, H } = prepCanvas(canvas, height);
    const min = Math.min(...values), max = Math.max(...values), sp = max - min || 1;
    const c = color || (values[values.length - 1] >= values[0] ? "#2fdc8f" : "#ff5a74");
    const x = i => 1 + i / (values.length - 1) * (W - 2), y = v => H - 2 - (v - min) / sp * (H - 4);
    ctx.beginPath(); values.forEach((v, i) => i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v)));
    ctx.strokeStyle = c; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
    ctx.lineTo(W - 1, H); ctx.lineTo(1, H); ctx.closePath(); ctx.fillStyle = hexA(c, .12); ctx.fill();
  }
  function drawSparks(scope = document) {
    scope.querySelectorAll("canvas[data-spark]").forEach(cv => {
      const vals = cv.dataset.spark.split(",").map(Number);
      sparkline(cv, vals, { height: +cv.dataset.h || cv.clientHeight || 28, color: cv.dataset.color || null });
    });
  }

  /* --------------------------- Tri / filtre ------------------------ */
  function makeSortableTable({ tableEl, rows, columns, renderRow, initialSort, cardsEl, renderCard, onRender }) {
    let sortKey = initialSort ? initialSort.key : columns[0].key;
    let sortDir = initialSort ? initialSort.dir : "asc";
    let filterFn = () => true;
    function apply() {
      const data = rows.filter(filterFn);
      data.sort((a, b) => {
        let va = a[sortKey], vb = b[sortKey];
        if (typeof va === "string") va = va.toLowerCase();
        if (typeof vb === "string") vb = vb.toLowerCase();
        if (bad(va)) va = sortDir === "asc" ? Infinity : -Infinity;
        if (bad(vb)) vb = sortDir === "asc" ? Infinity : -Infinity;
        return va < vb ? (sortDir === "asc" ? -1 : 1) : va > vb ? (sortDir === "asc" ? 1 : -1) : 0;
      });
      tableEl.querySelector("tbody").innerHTML = data.map(renderRow).join("") || `<tr><td colspan="${columns.length}" style="padding:28px;text-align:center;color:var(--muted)">Aucun résultat.</td></tr>`;
      tableEl.querySelectorAll("thead th[data-key]").forEach(th => {
        th.querySelector(".arrow") && th.querySelector(".arrow").remove();
        th.setAttribute("aria-sort", th.dataset.key === sortKey ? (sortDir === "asc" ? "ascending" : "descending") : "none");
        if (th.dataset.key === sortKey) th.insertAdjacentHTML("beforeend", `<span class="arrow">${sortDir === "asc" ? "↑" : "↓"}</span>`);
      });
      if (cardsEl && renderCard) cardsEl.innerHTML = data.map(renderCard).join("") || `<div style="padding:24px;text-align:center;color:var(--muted)">Aucun résultat.</div>`;
      onRender && onRender(data);
    }
    tableEl.querySelectorAll("thead th[data-key]").forEach(th => {
      th.tabIndex = 0;
      const go = () => { const k = th.dataset.key; if (sortKey === k) sortDir = sortDir === "asc" ? "desc" : "asc"; else { sortKey = k; sortDir = "desc"; } apply(); };
      th.addEventListener("click", go);
      th.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    apply();
    return { refresh: apply, setFilter: fn => { filterFn = fn; apply(); } };
  }
  function rowCard({ href, code, title, tag, tagCls, price, extras = [] }) {
    return `<a href="${href}" class="card row-card">
      <div class="row-card-head"><div><span class="code-badge">${code}</span><div class="row-card-title">${title}</div></div>${tag !== undefined ? `<span class="tag ${tagCls}">${tag}</span>` : ""}</div>
      ${price !== undefined ? `<div class="row-card-price">${price}</div>` : ""}
      ${extras.length ? `<div class="row-card-extras">${extras.map(([l, v]) => `<div class="field"><span class="l">${l}</span><span class="v">${v}</span></div>`).join("")}</div>` : ""}
    </a>`;
  }
  function initTableScrollHints() { /* conservé pour compatibilité */ }

  /* ------------------------- Moteur « Bons plans » ------------------------- */
  // Score indicatif sur 100. Méthode publique, détaillée sur bons-plans.html.
  // Dès que l'historique compte au moins 10 séances, le score intègre la
  // tendance sur 20 séances et une liquidité moyenne (plus robuste qu'un
  // seul jour). Sinon, il retombe sur la méthode d'origine (PER, jour, liquidité).
  const clamp = v => Math.max(0, Math.min(100, v));
  function computeOpportunityScore(action) {
    const h = action.history, l = h[h.length - 1];
    const per = l.per;
    let scoreVal = 50;
    if (!bad(per) && per > 0) scoreVal = clamp(100 - ((per - 5) / (40 - 5)) * 100);
    else if (!bad(per) && per <= 0) scoreVal = 10;
    const v = l.variation ?? 0;
    const scoreMomentum = clamp(((v + 5) / 10) * 100);
    const win = h.slice(-20);
    const liqAvg = win.reduce((s, p) => s + (p.volValeurPct ?? 0), 0) / win.length;
    const scoreLiquidite = clamp((liqAvg / 8) * 100);
    const rich = h.length >= 10;
    const tendance = rich ? perf(h, "cours", 20) : null;
    const scoreTendance = tendance === null ? 50 : clamp(((tendance + 10) / 20) * 100);
    const w = rich ? { val: .45, tend: .25, mom: .10, liq: .20 } : { val: .5, tend: 0, mom: .3, liq: .2 };
    const score = scoreVal * w.val + scoreTendance * w.tend + scoreMomentum * w.mom + scoreLiquidite * w.liq;
    return {
      score: Math.round(score), scoreVal: Math.round(scoreVal), scoreTendance: Math.round(scoreTendance), scoreMomentum: Math.round(scoreMomentum), scoreLiquidite: Math.round(scoreLiquidite),
      per, variation: v, liq: liqAvg, tendance, weights: w, rich
    };
  }

  /* ------------------------------ Navigation ------------------------------ */
  function markActiveNav() { /* l'en-tête marque déjà la page active (shell.js) */ }
  function injectSessionPill(el, market, source) {
    if (!el) return;
    const age = daysSince(market.date);
    const stale = age !== null && age > 4;
    const label = source === "drive" ? "historique actif" : "instantané embarqué";
    el.innerHTML = `<span class="blink${stale ? " stale" : ""}"></span> ${stale ? "Dernière séance disponible" : "Séance du"} ${fmtDate(market.date, true)} · ${label}`;
  }
  function freshnessBanner(market) {
    const age = daysSince(market.date);
    if (age === null || age <= 4) return "";
    return `<div class="banner warn"><span class="bi">!</span><div><b>Les cours affichés datent du ${fmtDate(market.date, true)}.</b> La collecte automatique depuis brvm.org est en pause : les chiffres reprendront leur mise à jour dès sa relance. Les données ci-dessous restent les dernières réellement publiées.</div></div>`;
  }

  function initNav() {
    const toggle = document.querySelector(".nav-toggle");
    if (!toggle) return;
    const set = open => { document.body.classList.toggle("nav-open", open); toggle.setAttribute("aria-expanded", open); };
    toggle.addEventListener("click", () => set(!document.body.classList.contains("nav-open")));
    document.querySelectorAll(".nav a").forEach(a => a.addEventListener("click", () => set(false)));
    document.addEventListener("keydown", e => { if (e.key === "Escape") set(false); });
  }
  function initHeaderScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const on = () => header.classList.toggle("scrolled", window.scrollY > 8);
    on(); window.addEventListener("scroll", on, { passive: true });
  }
  let io = null;
  function observe(el) { if (io && !el.dataset.rv) { el.dataset.rv = "1"; io.observe(el); } }
  function initReveal() {
    if (!("IntersectionObserver" in window)) { document.querySelectorAll("[data-reveal]").forEach(el => el.classList.add("is-visible")); return; }
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: .04 });
    document.querySelectorAll("[data-reveal]").forEach(observe);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      if (n.matches("[data-reveal]")) observe(n);
      n.querySelectorAll && n.querySelectorAll("[data-reveal]").forEach(observe);
    }))).observe(document.body, { childList: true, subtree: true });
    setTimeout(() => document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach(el => {
      const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("is-visible");
    }), 2000);
  }
  function countUp(el, target, { decimals = 0, duration = 1000, prefix = "", suffix = "" } = {}) {
    if (!el || bad(target)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = prefix + fmtNum(target, decimals) + suffix; return; }
    const t0 = performance.now();
    const step = now => { const t = Math.min((now - t0) / duration, 1), e = 1 - Math.pow(1 - t, 3); el.textContent = prefix + fmtNum(target * e, decimals) + suffix; if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function onResizeWidth(fn) {
    let w = innerWidth, t = null;
    addEventListener("resize", () => { if (Math.abs(innerWidth - w) < 2) return; w = innerWidth; clearTimeout(t); t = setTimeout(fn, 150); });
  }
  document.addEventListener("DOMContentLoaded", () => { initNav(); initHeaderScroll(); initReveal(); });

  return {
    fmtFCFA, fmtNum, fmtPct, fmtCompact, fmtDate, pctClass, tagClass, arrow, parseDateFR, esc, niceName,
    renderTicker, actionsAsArray, obligationsAsArray, indicesAsArray, obligationType, societe, indexName, last, perf, volatility, daysSince,
    drawLineChart, sparkline, drawSparks, makeSortableTable, rowCard, computeOpportunityScore, markActiveNav, injectSessionPill, freshnessBanner,
    initTableScrollHints, initReveal, initNav, initHeaderScroll, countUp, onResizeWidth
  };
})();
