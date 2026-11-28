/**
 * Cerveau de Kauri : scénarios 100 % côté navigateur, sans clé d'API.
 * Il répond à partir des données de marché réelles (Drive), du lexique,
 * des fiches sociétés, de l'annuaire SGI/SGO et des pages éditoriales.
 */
import type { MarketData } from "@/lib/market";
import { GLOSSAIRE } from "@/data/glossaire";
import { BOURSES, TIMELINE, ORDRE_PRIX, ORDRE_VALIDITE } from "@/data/editorial";
import { SGI, SGO, SOCIETES, SECTEURS, indexName, profil } from "@/lib/societes";
import { arrow, fmtCompact, fmtDate, fmtNum, fmtPct, niceName, norm } from "@/lib/format";
import { perf } from "@/lib/analytics";
import { computeScore } from "@/lib/score";

export type Link_ = { label: string; href: string; external?: boolean };
export type Reply = { text: string; links?: Link_[]; chips?: string[]; rows?: [string, string, string][] };

export const STARTERS = ["Résumé de la séance", "Top du jour", "Les bons plans", "Comment débuter ?", "Trouver une SGI", "C'est quoi un FCP ?"];

const has = (q: string, words: string[]) => words.some(w => q.includes(w));
const ALIASES: Record<string, string[]> = {
  SNTS: ["sonatel"], ORAC: ["orange ci", "orange cote", "orange"], ETIT: ["ecobank transnational", "eti "], ECOC: ["ecobank ci", "ecobank cote", "ecobank"],
  TTLC: ["total ci", "totalenergies ci", "total cote", "totalenergies cote"], TTLS: ["total senegal", "totalenergies senegal"], NTLC: ["nestle"], UNLC: ["unilever"],
  SLBC: ["solibra"], BICC: ["bicici", "bici"], SGBC: ["societe generale", "sgci", "sgbci"], SIBC: ["sib ", "societe ivoirienne de banque"], NSBC: ["nsia"],
  CBIBF: ["coris"], CIEC: ["cie ", "compagnie ivoirienne d electricite", "electricite"], SDCC: ["sodeci", "eau potable"], PALC: ["palmci", "palm ci"], SPHC: ["saph"],
  SOGC: ["sogb"], STBC: ["sitab", "tabac"], UNXC: ["uniwax", "wax"], FTSC: ["filtisac"], ABJC: ["servair"], BNBC: ["bernabe"], CFAC: ["cfao"], CABC: ["sicable"],
  PRSC: ["tractafric"], SAFC: ["safca"], SCRC: ["sucrivoire", "sucre"], STAC: ["setao"], SIVC: ["erium", "air liquide"], SMBC: ["smb ", "bitume"], SEMC: ["siem", "eviosys"],
  SHEC: ["vivo", "shell"], ORGT: ["oragroup", "orabank"], ONTBF: ["onatel", "moov"], LNBB: ["loterie"], NEIC: ["nei ceda", "nei-ceda", "neiceda"], BBGC: ["bridge bank"],
  SICC: ["sicor"], SDSC: ["agl", "africa global logistics", "bollore"], BOAB: ["boa benin", "bank of africa benin"], BOABF: ["boa burkina", "bank of africa burkina"],
  BOAC: ["boa ci", "boa cote", "bank of africa cote"], BOAM: ["boa mali", "bank of africa mali"], BOAN: ["boa niger", "bank of africa niger"], BOAS: ["boa senegal", "bank of africa senegal"],
  BICB: ["biic", "banque internationale pour l industrie et le commerce du benin"],
};
const PAYS = ["benin", "burkina", "cote d ivoire", "ivoire", "mali", "niger", "senegal", "togo", "guinee"];
const PAYS_LABEL: Record<string, string> = { benin: "Bénin", burkina: "Burkina Faso", "cote d ivoire": "Côte d'Ivoire", ivoire: "Côte d'Ivoire", mali: "Mali", niger: "Niger", senegal: "Sénégal", togo: "Togo", guinee: "Guinée-Bissau" };

function findCode(q: string, d: MarketData | null): string | null {
  const up = ` ${q.toUpperCase()} `;
  const codes = Object.keys(d?.actions || SOCIETES);
  const direct = codes.find(c => up.includes(` ${c} `));
  if (direct) return direct;
  for (const [code, al] of Object.entries(ALIASES)) if (al.some(a => q.includes(a))) return code;
  return null;
}
function findTerm(q: string) {
  const cands = GLOSSAIRE.map(g => ({ g, k: norm(g.term.replace(/\(.*?\)/g, "")).trim() })).filter(x => x.k.length >= 3);
  const exact = cands.filter(x => new RegExp(`(^| )${x.k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}( |$|s )`).test(q)).sort((a, b) => b.k.length - a.k.length);
  return exact[0]?.g || null;
}

export function answer(raw: string, d: MarketData | null): Reply {
  const q = ` ${norm(raw)} `;
  const acts = d ? Object.entries(d.actions).map(([code, s]) => ({ code, s, l: s.history[s.history.length - 1] })) : [];
  const noData: Reply = { text: "Je charge encore les données de marché. Réessayez dans un instant.", chips: STARTERS };

  if (has(q, [" bonjour", " salut", " bonsoir", " hello", " coucou", " hey "]) && q.length < 30)
    return { text: "Bonjour ! Je suis Kauri, le robot de Xofa. Je connais les cours de la BRVM, les sociétés cotées, les SGI, le vocabulaire de la bourse et je peux vous guider pour débuter. Que voulez-vous savoir ?", chips: STARTERS };
  if (has(q, [" merci", " super ", " parfait", " genial", " top merci"]))
    return { text: "Avec plaisir ! Une autre question sur le marché ou sur la façon d'investir ?", chips: STARTERS.slice(0, 4) };

  const askDef = has(q, [" c est quoi", " qu est ce", " definition", " definir", " signifie", " veut dire", " explique"]);
  if (askDef && !findCode(q, d)) { const t0 = findTerm(q); if (t0) return { text: `${t0.term} : ${t0.def}`, links: [{ label: "Voir le lexique", href: `/lexique?q=${encodeURIComponent(t0.term)}` }, ...(t0.voir ? [{ label: "En savoir plus", href: t0.voir }] : [])] }; }
  const advice = has(q, [" dois je ", " je dois ", " faut il acheter", " conseil", " acheter quoi", " quelle action acheter", " que dois", " recommande", " investir dans "]);
  const code = findCode(q, d);

  // Une société précise
  if (code) {
    const so = SOCIETES[code], pr = profil(code);
    if (!d) return noData;
    const s = d.actions[code];
    if (!s) return { text: `${code} : ${so?.activite || "société cotée"}. Je n'ai pas encore de cours pour ce titre.`, links: [{ label: "Fiche société", href: `/societes/${code}` }] };
    const l = s.history[s.history.length - 1], p20 = perf(s.history, "cours", 20), sc = computeScore(s);
    if (has(q, [" histoire", " historique", " introduction", " depuis quand", " cotee depuis", " creation", " fondee"]))
      return { text: `${niceName(s.nom)} ${so?.introduction ? `a été introduite à la BRVM le ${so.introduction}, selon sa fiche émetteur sur brvm.org.` : "est cotée à la BRVM ; sa date d'introduction n'est pas renseignée sur sa fiche brvm.org."} ${pr ? pr.texte : ""}`, links: [{ label: `Fiche société ${code}`, href: `/societes/${code}` }, { label: "Cours et graphique", href: `/detail?type=action&code=${code}` }] };
    return {
      text: `${niceName(s.nom)} (${code}) · ${so ? `${so.secteur}, ${so.pays}. ` : ""}${pr ? pr.texte.split(". ")[0] + "." : ""}${advice ? " Je ne donne pas de conseil personnalisé : voici les chiffres pour vous faire votre idée, à compléter avec les rapports de la société et l'avis d'une SGI." : ""}`,
      rows: [
        ["Cours", `${fmtNum(l.cours)} FCFA`, `${arrow(l.variation)} ${fmtPct(l.variation)}`],
        ["20 séances", p20 === null ? "—" : fmtPct(p20), ""],
        ["PER", l.per ? fmtNum(l.per, 2) : "n/d", ""],
        ["Capitalisation", fmtCompact(l.capGlob), ""],
        ["Score bons plans", `${sc.score}/100`, ""],
      ],
      links: [{ label: "Cours et graphique", href: `/detail?type=action&code=${code}` }, { label: "Présentation de la société", href: `/societes/${code}` }, { label: "Simuler un placement", href: `/simulateur?code=${code}` }],
      chips: ["Top du jour", "Les bons plans"],
    };
  }

  if (advice)
    return { text: "Je ne peux pas vous dire quoi acheter : Xofa ne donne pas de conseil personnalisé. En revanche, je peux vous montrer les données pour décider vous-même : le classement indicatif des bons plans, la fiche d'une société, ou le guide pour bien débuter. Une SGI agréée peut aussi vous conseiller.", links: [{ label: "Les bons plans du jour", href: "/bons-plans" }, { label: "Débuter en bourse", href: "/debuter" }, { label: "Trouver une SGI", href: "/sgi" }] };

  if (has(q, [" top ", " hausse", " monte", " gagnant", " meilleure perf", " flop", " baisse", " perdant", " chute"])) {
    if (!d) return noData;
    const down = has(q, [" flop", " baisse", " perdant", " chute"]);
    const sorted = acts.slice().sort((a, b) => (down ? a.l.variation - b.l.variation : b.l.variation - a.l.variation)).slice(0, 5);
    return { text: `${down ? "Les plus fortes baisses" : "Les plus fortes hausses"} de la séance du ${fmtDate(d.market.date)} :`, rows: sorted.map(a => [a.code, `${fmtNum(a.l.cours)} FCFA`, fmtPct(a.l.variation)]), links: [{ label: "Toutes les actions", href: "/actions" }, { label: "Carte du marché", href: "/carte" }], chips: [down ? "Top du jour" : "Flop du jour", "Résumé de la séance"] };
  }

  if (has(q, [" bon plan", " bons plans", " opportunit", " meilleur score", " score"])) {
    if (!d) return noData;
    const top = acts.map(a => ({ a, s: computeScore(a.s) })).sort((x, y) => y.s.score - x.s.score).slice(0, 5);
    return { text: "Le score bons plans combine la valorisation (PER), la tendance sur 20 séances, la dynamique du jour et la liquidité. C'est un point de départ pour votre analyse, pas une recommandation. Les cinq premiers :", rows: top.map(({ a, s }) => [a.code, `${s.score}/100`, fmtPct(a.l.variation)]), links: [{ label: "Classement complet et méthode", href: "/bons-plans" }] };
  }

  if (has(q, [" resume", " seance", " marche aujourd", " comment va", " tendance du marche", " point du marche", " capitalisation"])) {
    if (!d) return noData;
    const m = d.market, c = d.indices.BRVMC?.history.at(-1), t = d.indices.BRVM30?.history.at(-1);
    return { text: `Séance du ${fmtDate(m.date, true)} : ${m.breadth.up} valeurs en hausse, ${m.breadth.down} en baisse et ${m.breadth.flat} stables. Capitalisation actions : ${fmtCompact(m.capitalisationActions)}, valeur échangée : ${fmtCompact(m.valeurTransactions)}.`, rows: [["BRVM Composite", fmtNum(c?.cloture, 2), fmtPct(c?.variation)], ["BRVM 30", fmtNum(t?.cloture, 2), fmtPct(t?.variation)]], links: [{ label: "Tableau de bord", href: "/" }, { label: "Les indices", href: "/indices" }], chips: ["Top du jour", "Flop du jour", "Les secteurs"] };
  }

  if (has(q, [" indice", " composite", " brvm 30", " brvm30", " prestige", " principal", " secteurs", " sectoriel"])) {
    if (!d) return noData;
    const list = Object.entries(d.indices).map(([c, i]) => ({ c, i, l: i.history[i.history.length - 1] }));
    const wantSect = has(q, [" secteur", " sectoriel"]);
    const sel = list.filter(x => (wantSect ? x.i.categorie === "sectoriel" : x.i.categorie === "principal"));
    return { text: wantSect ? "Les sept indices sectoriels de la BRVM sur la dernière séance :" : "Les indices principaux : le Composite couvre toute la cote, le BRVM 30 les trente valeurs les plus liquides, le Prestige et le Principal leurs compartiments.", rows: sel.map(x => [indexName(x.c), fmtNum(x.l.cloture, 2), fmtPct(x.l.variation)]), links: [{ label: "Tous les indices", href: "/indices" }] };
  }

  const sect = SECTEURS.find(s => q.includes(norm(s)) || (s === "Services financiers" && has(q, [" banque", " banques", " financ"])) || (s === "Télécommunications" && has(q, [" telecom", " operateur"])) || (s === "Énergie" && has(q, [" petrol", " carburant"])));
  if (sect && d) {
    const list = acts.filter(a => SOCIETES[a.code]?.secteur === sect).sort((a, b) => b.l.variation - a.l.variation);
    return { text: `${list.length} sociétés cotées dans le secteur ${sect} :`, rows: list.slice(0, 12).map(a => [a.code, `${fmtNum(a.l.cours)} FCFA`, fmtPct(a.l.variation)]), links: [{ label: "Sociétés cotées par secteur", href: "/societes" }] };
  }

  if (has(q, [" sgi", " courtier", " intermediaire", " ouvrir un compte", " compte titre", " compte-titre", " par qui passer", " broker"])) {
    const p = PAYS.find(x => q.includes(` ${x}`));
    const pays = p ? PAYS_LABEL[p] : null;
    const list = pays ? SGI.filter(s => s.pays === pays) : [];
    return {
      text: pays ? `${list.length} SGI ${pays === "Côte d'Ivoire" ? "en" : "au"} ${pays} dans l'annuaire publié par la BRVM${list.length ? " :" : "."}` : `Pour acheter des actions à la BRVM, il faut passer par une SGI (Société de Gestion et d'Intermédiation), seule habilitée à transmettre vos ordres. L'annuaire publié par la BRVM en compte ${SGI.length} dans l'Union. Dites-moi votre pays pour que je vous les liste.`,
      rows: list.slice(0, 10).map(s => [s.nom, s.tel || "—", ""]),
      links: [{ label: "L'annuaire complet des SGI", href: "/sgi" }, { label: "Débuter en bourse", href: "/debuter" }],
      chips: pays ? ["C'est quoi une SGO ?", "Comment débuter ?"] : ["SGI au Sénégal", "SGI en Côte d'Ivoire", "SGI au Bénin"],
    };
  }

  if (has(q, [" sgo", " fcp", " sicav", " opcvm", " fonds", " gestion collective"]))
    return { text: `Un OPCVM est un fonds qui regroupe l'épargne de nombreux investisseurs pour l'investir dans un portefeuille diversifié. Il prend la forme d'un FCP (copropriété, sans personnalité morale) ou d'une SICAV (société). Il est géré par une SGO agréée par l'AMF-UMOA ; l'annuaire BRVM en liste ${SGO.length}. On achète et revend des parts à la valeur liquidative.`, links: [{ label: "FCP, SICAV et OPCVM expliqués", href: "/opcvm" }, { label: "La liste des SGO", href: "/sgi#sgo" }] };

  if (has(q, [" ordre", " au mieux", " cours limite", " limite", " validite", " tout ou rien", " carnet"]))
    return { text: `À la BRVM, un ordre précise le sens, le titre, la quantité, une limite de cours et une durée de validité. ${ORDRE_PRIX.map(o => `${o.nom} : ${o.def.split(".")[0]}.`).join(" ")} Validités possibles : ${ORDRE_VALIDITE.map(v => v.nom.toLowerCase()).join(", ")} ; par défaut, l'ordre est « jour ».`, links: [{ label: "Tout sur les ordres de bourse", href: "/ordres" }] };

  if (has(q, [" debut", " commencer", " comment investir", " premiere fois", " novice", " apprendre", " par ou commencer", " investir en bourse"]))
    return { text: "Pour débuter : 1) comprenez les bases (actions, obligations, risques), 2) fixez votre objectif et votre horizon, 3) choisissez une SGI agréée, 4) ouvrez un compte-titres et approvisionnez-le, 5) passez votre premier ordre, de préférence à cours limité, 6) suivez vos titres dans la durée. Vous pouvez aussi passer par un fonds (FCP) géré par une SGO.", links: [{ label: "Le guide du débutant", href: "/debuter" }, { label: "Trouver une SGI", href: "/sgi" }, { label: "Simuler un placement", href: "/simulateur" }] };

  if (has(q, [" simul", " combien gagner", " rapport", " rendement de mon", " si j avais", " projection"]))
    return { text: "Le simulateur propose trois calculs, tous illustratifs : rejouer un placement sur l'historique réel d'une action, projeter une épargne avec un rendement que vous choisissez, et calculer les coupons d'une obligation. Aucun résultat n'est une promesse de gain.", links: [{ label: "Ouvrir le simulateur", href: "/simulateur" }] };

  if (has(q, [" histoire", " historique", " creation", " cree", " date de", " quand", " bva", " origine"])) {
    const keys = TIMELINE.filter(t => /1973|1996|1998|2013|2023/.test(t.date));
    return { text: "Les grandes dates de la BRVM, d'après sa page historique officielle :", rows: keys.map(t => [t.date, t.titre, ""]), links: [{ label: "Toute l'histoire de la BRVM", href: "/histoire" }] };
  }

  const bourse = BOURSES.find(b => q.includes(` ${norm(b.sigle)} `) || norm(b.ville).split(" ").some(w => w.length >= 5 && q.includes(` ${w} `)) || (norm(b.pays).length >= 5 && q.includes(` ${norm(b.pays)} `)));
  if (bourse && !bourse.xofa) return { text: `${bourse.nom} (${bourse.sigle}), à ${bourse.ville}, ${bourse.pays}. Année : ${bourse.annee}. Indice phare : ${bourse.indice}. Devise : ${bourse.devise}. Régulateur : ${bourse.regulateur}. ${bourse.note}`, links: [{ label: "Toutes les bourses africaines", href: "/bourses-africaines" }, { label: `Site officiel ${bourse.sigle}`, href: bourse.site, external: true }] };
  if (has(q, [" bourses africaines", " autres bourses", " afrique", " jse", " nairobi", " lagos", " casablanca"]))
    return { text: `Xofa présente ${BOURSES.length} bourses africaines, de Johannesburg (la plus grande du continent) à Kigali (l'une des plus jeunes), avec leur indice, leur devise et leur régulateur.`, links: [{ label: "Les bourses africaines", href: "/bourses-africaines" }] };

  if (has(q, [" obligation", " emprunt", " coupon", " tresor"])) {
    const n = d ? Object.keys(d.obligations).length : null;
    return { text: `Une obligation est un prêt à un État, une institution ou une entreprise, rémunéré par un coupon et remboursé à l'échéance.${n ? ` La BRVM cote actuellement ${n} lignes obligataires.` : ""} Le simulateur calcule les coupons d'un emprunt.`, links: [{ label: "Les obligations cotées", href: "/obligations" }, { label: "Simuler une obligation", href: "/simulateur#obligation" }] };
  }

  if (has(q, [" horaire", " heure", " ouvert", " ferme", " quand cote"]))
    return { text: "La BRVM cote chaque jour ouvré, du lundi au vendredi, depuis 2001, et en continu depuis le 16 septembre 2013. Les heures exactes des phases de séance sont fixées par instruction de la BRVM : consultez brvm.org pour le calendrier en vigueur.", links: [{ label: "brvm.org", href: "https://www.brvm.org", external: true }, { label: "Fonctionnement de la BRVM", href: "/brvm" }] };

  if (has(q, [" dividende", " rendement"]))
    return { text: "Le dividende est la part du bénéfice versée chaque année aux actionnaires ; le rendement est le dividende divisé par le cours. Les données de séance ne publient pas les dividendes : consultez les rapports des sociétés sur brvm.org.", links: [{ label: "Lexique", href: "/lexique?q=dividende" }] };

  if (has(q, [" portefeuille", " suivre mes", " ma liste", " watchlist"]))
    return { text: "« Mon portefeuille » vous permet de suivre une liste de titres, enregistrée dans un fichier privé de votre propre Google Drive. Ce n'est pas un compte-titres : aucun ordre n'est passé.", links: [{ label: "Mon portefeuille", href: "/portefeuille" }] };

  if (has(q, [" pays", " membres", " uemoa", " combien de pays"]))
    return { text: "La BRVM est commune aux huit pays de l'UEMOA : Bénin, Burkina Faso, Côte d'Ivoire, Guinée-Bissau, Mali, Niger, Sénégal et Togo. Son siège est à Abidjan, avec une antenne nationale dans chaque pays.", links: [{ label: "La BRVM", href: "/brvm" }] };

  const term = findTerm(q);
  if (term) return { text: `${term.term} : ${term.def}`, links: [{ label: "Voir le lexique", href: `/lexique?q=${encodeURIComponent(term.term)}` }, ...(term.voir ? [{ label: "En savoir plus", href: term.voir }] : [])], chips: ["C'est quoi le PER ?", "C'est quoi un coupon ?"] };

  if (has(q, [" brvm", " bourse regionale"]))
    return { text: "La BRVM est la bourse commune aux huit pays de l'UEMOA, créée le 18 décembre 1996 et ouverte le 16 septembre 1998, avec son siège à Abidjan. On y négocie des actions et des obligations, en franc CFA, par l'intermédiaire des SGI.", links: [{ label: "Comprendre la BRVM", href: "/brvm" }, { label: "Son histoire", href: "/histoire" }] };

  return {
    text: "Je n'ai pas bien compris. Je peux vous donner le cours d'une société (« cours de Sonatel »), le résumé de la séance, les bons plans, la définition d'un terme (« c'est quoi le PER ? »), la liste des SGI d'un pays, ou vous guider pour débuter.",
    chips: STARTERS,
  };
}
