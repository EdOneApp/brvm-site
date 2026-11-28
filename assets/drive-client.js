/**
 * drive-client.js
 * ------------------------------------------------------------------
 * Charge l'historique BRVM depuis 3 fichiers JSON publics sur Google
 * Drive (écrits chaque jour par le scraper GitHub Actions, voir
 * /scripts et /.github/workflows). Ne nécessite AUCUNE connexion de
 * l'utilisateur : les fichiers Drive sont partagés en lecture publique
 * et lus via une clé API restreinte.
 *
 * Fournit une promesse globale window.BRVM_DATA_READY qui résout avec
 * un objet { actions, obligations, indices, market, source, updated }.
 * `source` vaut "drive" si l'historique réel a pu être chargé, sinon
 * "seed" (repli sur l'instantané embarqué dans data-seed.js).
 * ------------------------------------------------------------------
 */

(function () {
  const CACHE_KEY = "xofa_history_cache_v2";
  const CACHE_TTL_MS = 10 * 60 * 1000; // 10 min : évite de re-frapper l'API à chaque navigation

  function driveFileUrl(fileId, apiKey) {
    return `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${apiKey}`;
  }

  async function fetchDriveJson(fileId, apiKey) {
    if (!fileId || !apiKey) return null;
    const res = await fetch(driveFileUrl(fileId, apiKey), { cache: "no-store" });
    if (!res.ok) throw new Error(`Drive fetch ${fileId} → HTTP ${res.status}`);
    return res.json();
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.cachedAt > CACHE_TTL_MS) return null;
      return parsed.data;
    } catch (e) { return null; }
  }

  function writeCache(data) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ cachedAt: Date.now(), data }));
    } catch (e) { /* quota / navigation privée : tant pis, pas bloquant */ }
  }

  // Fusionne un historique Drive (peut être partiel/plus long) avec le seed,
  // en gardant l'union chronologique par titre, sans doublons de date.
  function mergeSeries(driveSeries, seedSeries) {
    const out = {};
    const codes = new Set([...Object.keys(driveSeries || {}), ...Object.keys(seedSeries || {})]);
    codes.forEach(code => {
      const d = (driveSeries && driveSeries[code]) || null;
      const s = seedSeries[code] || null;
      const base = d || s;
      if (!base) return;
      const byDate = {};
      (s ? s.history : []).forEach(pt => byDate[pt.date] = pt);
      (d ? d.history : []).forEach(pt => byDate[pt.date] = pt); // Drive prioritaire si même date
      const history = Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date));
      out[code] = { ...base, history };
    });
    return out;
  }


  // Le robot tourne aussi le week-end et les jours fériés : il réécrit alors
  // la dernière séance connue sous une nouvelle date. On ne garde que les
  // vraies séances (lundi à vendredi, et un point différent du précédent),
  // pour que graphiques, performances et tendances ne soient pas faussés.
  function isWeekend(iso) {
    const d = new Date(iso + "T12:00:00Z").getUTCDay();
    return d === 0 || d === 6;
  }
  function samePoint(a, b) {
    if (!a || !b) return false;
    const keys = ["cours", "cloture", "variation", "volTitres", "volValeur", "couponCouru"];
    return keys.every(k => a[k] === b[k]);
  }
  // Dates sans séance : week-ends, et jours où AUCUNE action n'a bougé par
  // rapport au point précédent (jour férié réécrit à l'identique par le robot).
  function nonSessionDates(actions) {
    const total = {}, dup = {};
    Object.values(actions).forEach(s => {
      s.history.forEach((pt, i) => {
        total[pt.date] = (total[pt.date] || 0) + 1;
        if (samePoint(s.history[i - 1], pt)) dup[pt.date] = (dup[pt.date] || 0) + 1;
      });
    });
    const skip = new Set();
    Object.keys(total).forEach(d => {
      if (isWeekend(d) || (dup[d] && dup[d] === total[d])) skip.add(d);
    });
    return skip;
  }
  function cleanSeries(series, skip) {
    Object.values(series).forEach(s => {
      const out = s.history.filter(pt => !skip.has(pt.date));
      s.history = out.length ? out : s.history.slice(-1);
    });
    return series;
  }

  // Agrégats du marché recalculés à partir des données réelles du dernier
  // point de chaque action (et non de l'instantané embarqué d'août).
  function computeMarket(actions, obligations, fallback) {
    const list = Object.values(actions);
    const latestDate = list.reduce((m, a) => {
      const d = a.history.length ? a.history[a.history.length - 1].date : null;
      return d && d > m ? d : m;
    }, "");
    let cap = 0, capPrev = 0, valeur = 0, n = 0, up = 0, down = 0, flat = 0;
    list.forEach(a => {
      const h = a.history, last = h[h.length - 1];
      if (!last) return;
      n++;
      cap += last.capGlob || 0;
      valeur += last.volValeur || 0;
      const v = last.variation || 0;
      if (v > 0) up++; else if (v < 0) down++; else flat++;
      const prev = h[h.length - 2];
      capPrev += prev ? (prev.capGlob || 0) : (last.capGlob || 0) / (1 + v / 100);
    });
    return {
      ...fallback,
      date: latestDate || fallback.date,
      capitalisationActions: cap || fallback.capitalisationActions,
      valeurTransactions: valeur || fallback.valeurTransactions,
      nombreSocietes: list.length,
      variationCapVeille: capPrev ? ((cap / capPrev) - 1) * 100 : fallback.variationCapVeille,
      breadth: { up, down, flat }
    };
  }

  async function load() {
    const cfg = window.BRVM_CONFIG || {};
    const seed = window.BRVM_SEED;
    const cached = readCache();
    if (cached) return cached;

    const configured = cfg.DRIVE_API_KEY && cfg.FILE_ID_ACTIONS && cfg.FILE_ID_OBLIGATIONS && cfg.FILE_ID_INDICES;

    if (!configured) {
      const result = { ...seed, source: "seed" };
      result.market = computeMarket(result.actions, result.obligations, seed.market);
      writeCache(result);
      return result;
    }

    try {
      const [actionsDoc, obligationsDoc, indicesDoc] = await Promise.all([
        fetchDriveJson(cfg.FILE_ID_ACTIONS, cfg.DRIVE_API_KEY),
        fetchDriveJson(cfg.FILE_ID_OBLIGATIONS, cfg.DRIVE_API_KEY),
        fetchDriveJson(cfg.FILE_ID_INDICES, cfg.DRIVE_API_KEY)
      ]);

      const rawActions = mergeSeries(actionsDoc && actionsDoc.series, seed.actions);
      const skip = nonSessionDates(rawActions);
      const mergedActions = cleanSeries(rawActions, skip);
      const mergedObligations = cleanSeries(mergeSeries(obligationsDoc && obligationsDoc.series, seed.obligations), skip);
      const mergedIndices = cleanSeries(mergeSeries(indicesDoc && indicesDoc.series, seed.indices), skip);

      // La date/heure affichées dans le bandeau "MAJ" doivent refléter le
      // dernier point réellement présent dans l'historique fusionné, pas
      // rester figées sur l'instantané de départ (data-seed.js).
      const latestDate = Object.values(mergedActions).reduce((max, a) => {
        const d = a.history.length ? a.history[a.history.length - 1].date : null;
        return d && d > max ? d : max;
      }, seed.market.date);
      const updatedIso = [actionsDoc, obligationsDoc, indicesDoc].map(d => d && d.updated).filter(Boolean).sort().pop();
      const heure = updatedIso ? updatedIso.slice(11, 16) : seed.market.heure;

      const result = {
        source: "drive",
        updated: updatedIso || seed.updated,
        actions: mergedActions,
        obligations: mergedObligations,
        indices: mergedIndices,
        // ⚠️ Seules la date et l'heure sont recalculées à partir des vraies
        // données Drive. Les autres agrégats du bandeau (valeur des
        // transactions, capitalisation totale...) restent ceux du dernier
        // scrape embarqué dans data-seed.js : le scraper ne les republie pas
        // encore sur Drive. Voir scripts/scrape_brvm.py (`market_raw`) pour
        // les y ajouter si besoin.
        market: { ...computeMarket(mergedActions, mergedObligations, seed.market), date: latestDate, heure }
      };
      writeCache(result);
      return result;
    } catch (err) {
      console.warn("[BRVM] Impossible de charger l'historique Drive, repli sur les données du jour.", err);
      const result = { ...seed, source: "seed", driveError: String(err) };
      result.market = computeMarket(result.actions, result.obligations, seed.market);
      writeCache(result);
      return result;
    }
  }

  window.BRVM_DATA_READY = load();
})();