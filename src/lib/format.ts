const NF: Record<number, Intl.NumberFormat> = {};
const nf = (d: number) => NF[d] || (NF[d] = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }));
const bad = (n: unknown): n is null | undefined => n === null || n === undefined || Number.isNaN(n as number);

export const fmtNum = (n: number | null | undefined, d = 0) => (bad(n) ? "—" : nf(d).format(n));
export const fmtFCFA = (n: number | null | undefined, d = 0) => (bad(n) ? "—" : nf(d).format(n) + " FCFA");
export const fmtPct = (n: number | null | undefined, d = 2) => (bad(n) ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(d).replace(".", ",")} %`);
export function fmtCompact(n: number | null | undefined, unit = " FCFA") {
  if (bad(n)) return "—";
  const a = Math.abs(n);
  if (a >= 1e11) return fmtNum(n / 1e9, 0) + " Md" + unit;
  if (a >= 1e9) return fmtNum(n / 1e9, 2) + " Md" + unit;
  if (a >= 1e6) return fmtNum(n / 1e6, 1) + " M" + unit;
  return fmtNum(n) + unit;
}
export const pctClass = (n?: number | null) => (bad(n) || n === 0 ? "nul" : n > 0 ? "up" : "down");
export const tagClass = (n?: number | null) => (bad(n) || n === 0 ? "tag-nul" : n > 0 ? "tag-up" : "tag-down");
export const arrow = (n?: number | null) => (bad(n) || n === 0 ? "→" : n > 0 ? "▲" : "▼");

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
export function fmtDate(iso?: string, long = false) {
  if (!iso) return "—";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) return iso;
  const d = new Date(iso.slice(0, 10) + "T12:00:00Z");
  return long ? `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS_L[d.getUTCMonth()]} ${d.getUTCFullYear()}` : `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const daysSince = (iso?: string) => (iso ? Math.floor((Date.now() - new Date(iso.slice(0, 10) + "T12:00:00Z").getTime()) / 864e5) : null);

const KEEP = new Set(["CIE", "SAPH", "SOGB", "SITAB", "SODE", "SICOR", "SMB", "NSIA", "BICI", "SIB", "CFAO", "SAFCA", "NEI-CEDA", "SETAO", "SIEM", "BOA", "AGL", "BIIC", "ETI"]);
const SMALL = new Set(["of", "de", "du", "des", "la", "le", "et", "pour", "l", "d", "en"]);
/** « BANK OF AFRICA COTE D'IVOIRE » -> « Bank of Africa Côte d'Ivoire » */
export function niceName(s?: string) {
  if (!s) return "";
  s = s.replace(/\s+/g, " ").trim();
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(" ").map((w, i) => {
    if (KEEP.has(w.toUpperCase())) return w.toUpperCase();
    if (i > 0 && SMALL.has(w)) return w;
    return w.replace(/(^|[-'’])(\p{L})/gu, (_m, p, c) => p + c.toUpperCase());
  }).join(" ")
    .replace(/Cote D['’]ivoire/i, "Côte d'Ivoire").replace(/ D['’]([A-Z])/g, " d'$1").replace(/\bBenin\b/, "Bénin").replace(/\bSenegal\b/, "Sénégal")
    .replace(/ L['’]i/g, " l'I").replace(/Telecommunications/, "Télécommunications").replace(/Energie/, "Énergie")
    .replace(/\bSociete\b/g, "Société").replace(/\bGenerale\b/g, "Générale").replace(/\bSenegal\b/g, "Sénégal");
}
export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function norm(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9% ]/g, " ").replace(/\s+/g, " ");
}
