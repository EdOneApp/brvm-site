/**
 * editorial.js : contenus éditoriaux de Xofa (histoire, bourses africaines).
 * Chronologie : page « Historique » officielle de la BRVM (brvm.org/fr/historique)
 * et avis BRVM sur la réorganisation des compartiments (brvm.org/fr/node/882187).
 * Bourses africaines : faits de structure uniquement (ville, année, indice, devise),
 * sans chiffre de marché, pour ne rien afficher qui ne soit vérifiable et stable.
 */
window.XOFA_TIMELINE = [
  { date: "14 novembre 1973", titre: "Le traité de l'UMOA", texte: "Signature du traité constituant l'Union Monétaire Ouest Africaine entre le Bénin, le Burkina Faso, la Côte d'Ivoire, le Mali, le Niger, le Sénégal et le Togo. La Guinée-Bissau la rejoint en 1997." },
  { date: "1974 · 1976", titre: "La Bourse des Valeurs d'Abidjan", texte: "Créée en 1974, la BVA ouvre ses échanges en 1976. Elle reste la seule bourse de l'Afrique de l'Ouest francophone jusqu'à sa fermeture fin 1997, quand la BRVM prend le relais et reprend ses sociétés cotées." },
  { date: "17 décembre 1993", titre: "La décision d'un marché régional", texte: "Le Conseil des Ministres de l'UMOA décide la création d'un Marché Financier Régional et confie le projet à la BCEAO." },
  { date: "18 décembre 1996", titre: "Naissance de la BRVM et du DC/BR", texte: "La BRVM et le Dépositaire Central / Banque de Règlement sont créés à Cotonou, au Bénin, sous forme de sociétés anonymes privées. Le siège de la bourse est établi à Abidjan." },
  { date: "20 novembre 1997", titre: "Un régulateur pour le marché", texte: "Installation du Conseil Régional de l'Épargne Publique et des Marchés Financiers (CREPMF), l'organe de régulation, devenu depuis l'AMF-UMOA." },
  { date: "16 septembre 1998", titre: "Première séance", texte: "Démarrage des activités de la BRVM et du DC/BR : les huit pays de l'Union partagent désormais une seule bourse." },
  { date: "24 mars 1999", titre: "Cotation électronique décentralisée", texte: "Les ordres peuvent être transmis depuis chacun des pays membres, sans se déplacer à Abidjan." },
  { date: "12 novembre 2001", titre: "Cotation quotidienne", texte: "La bourse passe à une séance de cotation chaque jour ouvré." },
  { date: "2 juillet 2007", titre: "Règlement-livraison à T+3", texte: "Le délai entre la transaction et le règlement-livraison des titres passe de cinq à trois jours." },
  { date: "16 septembre 2013", titre: "Cotation en continu", texte: "Les cours évoluent désormais en continu pendant la séance, au fil des ordres." },
  { date: "juin 2014", titre: "Entrée dans les indices internationaux", texte: "MSCI crée un indice dédié au marché de l'UEMOA, et la BRVM intègre les indices MSCI et S&P Dow Jones." },
  { date: "14 novembre 2016", titre: "MSCI Frontier Markets", texte: "La BRVM est intégrée aux indices MSCI des marchés frontières." },
  { date: "19 mars 2018", titre: "Un troisième compartiment", texte: "Ouverture d'un troisième compartiment actions, destiné aux entreprises en croissance." },
  { date: "17 février 2020", titre: "Smart Market Surveillance", texte: "Lancement d'une nouvelle plateforme de surveillance du marché financier de l'UEMOA." },
  { date: "2 janvier 2023", titre: "BRVM 30 et BRVM Prestige", texte: "Réorganisation en compartiments Prestige, Principal et Croissance. Deux nouveaux indices démarrent en base 100 : le BRVM 30, qui remplace le BRVM 10, et le BRVM Prestige." },
  { date: "2 janvier 2025", titre: "Sept nouveaux indices sectoriels", texte: "Une nouvelle nomenclature sectorielle entre en vigueur : Télécommunications, Services financiers, Consommation de base, Consommation discrétionnaire, Énergie, Industriels et Services publics." }
];

window.XOFA_BOURSES = [
  { nom: "Bourse Régionale des Valeurs Mobilières", sigle: "BRVM", pays: "8 pays de l'UEMOA", ville: "Abidjan", annee: "1998", indice: "BRVM Composite, BRVM 30", devise: "Franc CFA (XOF)", site: "https://www.brvm.org", region: "Afrique de l'Ouest", xofa: true },
  { nom: "Johannesburg Stock Exchange", sigle: "JSE", pays: "Afrique du Sud", ville: "Johannesburg", annee: "1887", indice: "FTSE/JSE All Share", devise: "Rand (ZAR)", site: "https://www.jse.co.za", region: "Afrique australe" },
  { nom: "Bourse de Casablanca", sigle: "BVC", pays: "Maroc", ville: "Casablanca", annee: "1929", indice: "MASI", devise: "Dirham (MAD)", site: "https://www.casablanca-bourse.com", region: "Afrique du Nord" },
  { nom: "Egyptian Exchange", sigle: "EGX", pays: "Égypte", ville: "Le Caire et Alexandrie", annee: "1883", indice: "EGX 30", devise: "Livre égyptienne (EGP)", site: "https://www.egx.com.eg", region: "Afrique du Nord" },
  { nom: "Nigerian Exchange", sigle: "NGX", pays: "Nigeria", ville: "Lagos", annee: "1960", indice: "NGX All-Share Index", devise: "Naira (NGN)", site: "https://ngxgroup.com", region: "Afrique de l'Ouest" },
  { nom: "Ghana Stock Exchange", sigle: "GSE", pays: "Ghana", ville: "Accra", annee: "1990", indice: "GSE Composite Index", devise: "Cedi (GHS)", site: "https://gse.com.gh", region: "Afrique de l'Ouest" },
  { nom: "Nairobi Securities Exchange", sigle: "NSE", pays: "Kenya", ville: "Nairobi", annee: "1954", indice: "NASI, NSE 20", devise: "Shilling kényan (KES)", site: "https://www.nse.co.ke", region: "Afrique de l'Est" },
  { nom: "Bourse des Valeurs Mobilières de l'Afrique Centrale", sigle: "BVMAC", pays: "6 pays de la CEMAC", ville: "Douala", annee: "2019 (bourse unifiée)", indice: "—", devise: "Franc CFA (XAF)", site: "https://www.bvm-ac.org", region: "Afrique centrale" },
  { nom: "Bourse de Tunis", sigle: "BVMT", pays: "Tunisie", ville: "Tunis", annee: "1969", indice: "TUNINDEX", devise: "Dinar tunisien (TND)", site: "https://www.bvmt.com.tn", region: "Afrique du Nord" },
  { nom: "Stock Exchange of Mauritius", sigle: "SEM", pays: "Maurice", ville: "Port-Louis", annee: "1989", indice: "SEMDEX", devise: "Roupie mauricienne (MUR)", site: "https://www.stockexchangeofmauritius.com", region: "Océan Indien" },
  { nom: "Botswana Stock Exchange", sigle: "BSE", pays: "Botswana", ville: "Gaborone", annee: "1989", indice: "DCI", devise: "Pula (BWP)", site: "https://www.bse.co.bw", region: "Afrique australe" },
  { nom: "Dar es Salaam Stock Exchange", sigle: "DSE", pays: "Tanzanie", ville: "Dar es Salaam", annee: "1996", indice: "DSEI", devise: "Shilling tanzanien (TZS)", site: "https://www.dse.co.tz", region: "Afrique de l'Est" },
  { nom: "Lusaka Securities Exchange", sigle: "LuSE", pays: "Zambie", ville: "Lusaka", annee: "1994", indice: "LASI", devise: "Kwacha (ZMW)", site: "https://www.luse.co.zm", region: "Afrique australe" },
  { nom: "Uganda Securities Exchange", sigle: "USE", pays: "Ouganda", ville: "Kampala", annee: "1997", indice: "USE All Share", devise: "Shilling ougandais (UGX)", site: "https://www.use.or.ug", region: "Afrique de l'Est" },
  { nom: "Rwanda Stock Exchange", sigle: "RSE", pays: "Rwanda", ville: "Kigali", annee: "2011", indice: "RSE All Share", devise: "Franc rwandais (RWF)", site: "https://rse.rw", region: "Afrique de l'Est" },
  { nom: "Namibian Stock Exchange", sigle: "NSX", pays: "Namibie", ville: "Windhoek", annee: "1992", indice: "NSX Overall", devise: "Dollar namibien (NAD)", site: "https://www.nsx.com.na", region: "Afrique australe" }
];
