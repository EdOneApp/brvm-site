export type NavItem = { href: string; label: string; desc: string };
export const NAV: { label: string; items: NavItem[] }[] = [
  { label: "Marchés", items: [
    { href: "/actions", label: "Actions", desc: "Les cours des sociétés cotées" },
    { href: "/obligations", label: "Obligations", desc: "États, institutions, titrisations" },
    { href: "/indices", label: "Indices", desc: "Composite, BRVM 30, Prestige, secteurs" },
    { href: "/carte", label: "Carte du marché", desc: "La cote en un coup d'œil, par secteur" },
    { href: "/societes", label: "Sociétés cotées", desc: "Métiers, services, historique" },
  ]},
  { label: "Outils", items: [
    { href: "/bons-plans", label: "Bons plans", desc: "Le classement du jour, méthode ouverte" },
    { href: "/simulateur", label: "Simulateur", desc: "Rétro-calcul, épargne, obligations" },
    { href: "/comparer", label: "Comparateur", desc: "Mettre plusieurs titres face à face" },
    { href: "/portefeuille", label: "Mon portefeuille", desc: "Votre liste, dans votre Google Drive" },
  ]},
  { label: "Apprendre", items: [
    { href: "/debuter", label: "Débuter en bourse", desc: "Le guide pas à pas" },
    { href: "/guides/actions", label: "Comprendre les actions", desc: "Dividendes, PER, risques" },
    { href: "/guides/obligations", label: "Comprendre les obligations", desc: "Coupons, échéances, risques" },
    { href: "/brvm", label: "La BRVM", desc: "Fonctionnement, acteurs, chiffres" },
    { href: "/histoire", label: "Histoire de la BRVM", desc: "De la BVA de 1976 à aujourd'hui" },
    { href: "/ordres", label: "Les ordres de bourse", desc: "Types, validité, exécution" },
    { href: "/opcvm", label: "FCP, SICAV et OPCVM", desc: "Investir via un fonds" },
    { href: "/sgi", label: "SGI et SGO", desc: "L'annuaire complet, avec contacts" },
    { href: "/bourses-africaines", label: "Bourses africaines", desc: "Les autres places du continent" },
    { href: "/lexique", label: "Lexique", desc: "Plus de 120 termes expliqués" },
    { href: "/faq", label: "Questions fréquentes", desc: "Les réponses essentielles" },
  ]},
];
