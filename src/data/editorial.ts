/**
 * Contenus éditoriaux vérifiés.
 * - Chronologie : page « Historique » de brvm.org et avis BRVM du 2 janvier 2023.
 * - Ordres : Règlement général de la BRVM (version février 2020), art. 26 à 50.
 * - Bourses africaines : faits de structure (ville, année, indice, devise, régulateur).
 */
export const TIMELINE = [
  { date: "14 novembre 1973", titre: "Le traité de l'UMOA", texte: "Signature du traité constituant l'Union Monétaire Ouest Africaine entre le Bénin, le Burkina Faso, la Côte d'Ivoire, le Mali, le Niger, le Sénégal et le Togo. La Guinée-Bissau la rejoint en 1997." },
  { date: "1974 · 1976", titre: "La Bourse des Valeurs d'Abidjan", texte: "Créée en 1974, la BVA ouvre ses échanges en 1976. Elle reste la seule bourse de l'Afrique de l'Ouest francophone jusqu'à sa fermeture fin 1997. Ses sociétés cotées rejoignent la BRVM." },
  { date: "17 décembre 1993", titre: "La décision d'un marché régional", texte: "Le Conseil des Ministres de l'UMOA décide la création d'un Marché Financier Régional et confie le projet à la BCEAO." },
  { date: "18 décembre 1996", titre: "Naissance de la BRVM et du DC/BR", texte: "La BRVM et le Dépositaire Central / Banque de Règlement sont créés à Cotonou, au Bénin, sous forme de sociétés anonymes privées. Le siège de la bourse est établi à Abidjan." },
  { date: "20 novembre 1997", titre: "Un régulateur pour le marché", texte: "Installation du Conseil Régional de l'Épargne Publique et des Marchés Financiers (CREPMF), organe de régulation du marché, devenu depuis l'AMF-UMOA." },
  { date: "16 septembre 1998", titre: "Première séance", texte: "Démarrage des activités de la BRVM et du DC/BR : les huit pays de l'Union partagent désormais une seule bourse. Une grande partie des sociétés de la cote actuelle y sont introduites ce jour-là." },
  { date: "24 mars 1999", titre: "Cotation électronique décentralisée", texte: "Les ordres peuvent être transmis depuis chacun des pays membres, sans passer physiquement par Abidjan." },
  { date: "12 novembre 2001", titre: "Cotation quotidienne", texte: "La bourse passe à une séance de cotation chaque jour ouvré." },
  { date: "2 juillet 2007", titre: "Règlement-livraison à T+3", texte: "Le délai entre la transaction et le règlement-livraison des titres passe de cinq à trois jours." },
  { date: "16 septembre 2013", titre: "Cotation en continu", texte: "Les cours évoluent désormais en continu pendant la séance, chaque ordre étant confronté immédiatement au carnet d'ordres." },
  { date: "juin 2014", titre: "Entrée dans les indices internationaux", texte: "MSCI crée un indice dédié au marché de l'UEMOA, et la BRVM intègre les indices MSCI et S&P Dow Jones." },
  { date: "14 novembre 2016", titre: "MSCI Frontier Markets", texte: "La BRVM est intégrée aux indices MSCI des marchés frontières." },
  { date: "19 mars 2018", titre: "Un troisième compartiment", texte: "Ouverture d'un troisième compartiment actions, dédié aux petites capitalisations et aux entreprises en croissance." },
  { date: "17 février 2020", titre: "Smart Market Surveillance", texte: "Lancement d'une nouvelle plateforme de surveillance du marché financier de l'UEMOA." },
  { date: "2 janvier 2023", titre: "BRVM 30 et BRVM Prestige", texte: "Réorganisation en compartiments Prestige, Principal et Croissance. Deux nouveaux indices démarrent en base 100 : le BRVM 30, qui remplace le BRVM 10, et le BRVM Prestige." },
  { date: "2 janvier 2025", titre: "Sept indices sectoriels", texte: "Une nouvelle nomenclature sectorielle entre en vigueur : Télécommunications, Services financiers, Consommation de base, Consommation discrétionnaire, Énergie, Industriels et Services publics." },
];

export const PAYS_UEMOA = [
  { nom: "Bénin", capitale: "Porto-Novo", ville: "Cotonou" },
  { nom: "Burkina Faso", capitale: "Ouagadougou", ville: "Ouagadougou" },
  { nom: "Côte d'Ivoire", capitale: "Yamoussoukro", ville: "Abidjan" },
  { nom: "Guinée-Bissau", capitale: "Bissau", ville: "Bissau" },
  { nom: "Mali", capitale: "Bamako", ville: "Bamako" },
  { nom: "Niger", capitale: "Niamey", ville: "Niamey" },
  { nom: "Sénégal", capitale: "Dakar", ville: "Dakar" },
  { nom: "Togo", capitale: "Lomé", ville: "Lomé" },
];

export type Bourse = { nom: string; sigle: string; pays: string; ville: string; annee: string; indice: string; devise: string; regulateur: string; site: string; region: string; note: string; xofa?: boolean };
export const BOURSES: Bourse[] = [
  { nom: "Bourse Régionale des Valeurs Mobilières", sigle: "BRVM", pays: "8 pays de l'UEMOA", ville: "Abidjan", annee: "1998", indice: "BRVM Composite, BRVM 30, BRVM Prestige", devise: "Franc CFA (XOF)", regulateur: "AMF-UMOA", site: "https://www.brvm.org", region: "Afrique de l'Ouest", xofa: true, note: "Bourse partagée par huit pays, avec une cote unique, un dépositaire central unique (DC/BR) et une antenne dans chaque État." },
  { nom: "Johannesburg Stock Exchange", sigle: "JSE", pays: "Afrique du Sud", ville: "Johannesburg", annee: "1887", indice: "FTSE/JSE All Share", devise: "Rand (ZAR)", regulateur: "FSCA", site: "https://www.jse.co.za", region: "Afrique australe", note: "Née de la ruée vers l'or du Witwatersrand, c'est la plus grande bourse du continent, avec des marchés actions, obligations et dérivés." },
  { nom: "Bourse de Casablanca", sigle: "BVC", pays: "Maroc", ville: "Casablanca", annee: "1929", indice: "MASI", devise: "Dirham (MAD)", regulateur: "AMMC", site: "https://www.casablanca-bourse.com", region: "Afrique du Nord", note: "Pilier de la place financière Casablanca Finance City ; plusieurs groupes marocains cotés y sont aussi présents dans l'UEMOA." },
  { nom: "Egyptian Exchange", sigle: "EGX", pays: "Égypte", ville: "Le Caire et Alexandrie", annee: "1883", indice: "EGX 30", devise: "Livre égyptienne (EGP)", regulateur: "FRA", site: "https://www.egx.com.eg", region: "Afrique du Nord", note: "L'une des plus anciennes bourses du monde, issue des bourses d'Alexandrie et du Caire." },
  { nom: "Nigerian Exchange", sigle: "NGX", pays: "Nigeria", ville: "Lagos", annee: "1960", indice: "NGX All-Share Index", devise: "Naira (NGN)", regulateur: "SEC Nigeria", site: "https://ngxgroup.com", region: "Afrique de l'Ouest", note: "Héritière de la Lagos Stock Exchange, elle cote les grandes banques, cimentiers et télécoms nigérians." },
  { nom: "Ghana Stock Exchange", sigle: "GSE", pays: "Ghana", ville: "Accra", annee: "1990", indice: "GSE Composite Index", devise: "Cedi (GHS)", regulateur: "SEC Ghana", site: "https://gse.com.gh", region: "Afrique de l'Ouest", note: "Voisine anglophone de la BRVM, elle compte aussi un marché alternatif pour les PME." },
  { nom: "Nairobi Securities Exchange", sigle: "NSE", pays: "Kenya", ville: "Nairobi", annee: "1954", indice: "NASI, NSE 20", devise: "Shilling kényan (KES)", regulateur: "CMA Kenya", site: "https://www.nse.co.ke", region: "Afrique de l'Est", note: "Principale place d'Afrique de l'Est, connue pour la cotation de Safaricom, l'opérateur de M-Pesa." },
  { nom: "Bourse des Valeurs Mobilières de l'Afrique Centrale", sigle: "BVMAC", pays: "6 pays de la CEMAC", ville: "Douala", annee: "2019 (bourse unifiée)", indice: "—", devise: "Franc CFA (XAF)", regulateur: "COSUMAF", site: "https://www.bvm-ac.org", region: "Afrique centrale", note: "Pendant régional de la BRVM pour la CEMAC, issue de l'unification des bourses de Libreville et de Douala." },
  { nom: "Bourse de Tunis", sigle: "BVMT", pays: "Tunisie", ville: "Tunis", annee: "1969", indice: "TUNINDEX", devise: "Dinar tunisien (TND)", regulateur: "CMF", site: "https://www.bvmt.com.tn", region: "Afrique du Nord", note: "Bourse entièrement électronique, avec un marché principal et un marché alternatif." },
  { nom: "Stock Exchange of Mauritius", sigle: "SEM", pays: "Maurice", ville: "Port-Louis", annee: "1989", indice: "SEMDEX", devise: "Roupie mauricienne (MUR)", regulateur: "FSC Mauritius", site: "https://www.stockexchangeofmauritius.com", region: "Océan Indien", note: "Place très ouverte aux investisseurs étrangers, qui cote aussi des titres libellés en devises." },
  { nom: "Botswana Stock Exchange", sigle: "BSE", pays: "Botswana", ville: "Gaborone", annee: "1989", indice: "DCI", devise: "Pula (BWP)", regulateur: "NBFIRA", site: "https://www.bse.co.bw", region: "Afrique australe", note: "Bourse réputée pour sa stabilité, qui cote aussi des sociétés minières internationales." },
  { nom: "Dar es Salaam Stock Exchange", sigle: "DSE", pays: "Tanzanie", ville: "Dar es Salaam", annee: "1996", indice: "DSEI", devise: "Shilling tanzanien (TZS)", regulateur: "CMSA", site: "https://www.dse.co.tz", region: "Afrique de l'Est", note: "Bourse en développement, appuyée par la communauté d'Afrique de l'Est." },
  { nom: "Lusaka Securities Exchange", sigle: "LuSE", pays: "Zambie", ville: "Lusaka", annee: "1994", indice: "LASI", devise: "Kwacha (ZMW)", regulateur: "SEC Zambia", site: "https://www.luse.co.zm", region: "Afrique australe", note: "Créée lors de la libéralisation de l'économie zambienne, avec un fort poids du secteur minier." },
  { nom: "Uganda Securities Exchange", sigle: "USE", pays: "Ouganda", ville: "Kampala", annee: "1997", indice: "USE All Share", devise: "Shilling ougandais (UGX)", regulateur: "CMA Uganda", site: "https://www.use.or.ug", region: "Afrique de l'Est", note: "Elle cote aussi plusieurs sociétés kényanes en double cotation." },
  { nom: "Rwanda Stock Exchange", sigle: "RSE", pays: "Rwanda", ville: "Kigali", annee: "2011", indice: "RSE All Share", devise: "Franc rwandais (RWF)", regulateur: "CMA Rwanda", site: "https://rse.rw", region: "Afrique de l'Est", note: "L'une des plus jeunes bourses du continent." },
  { nom: "Namibian Stock Exchange", sigle: "NSX", pays: "Namibie", ville: "Windhoek", annee: "1992", indice: "NSX Overall", devise: "Dollar namibien (NAD)", regulateur: "NAMFISA", site: "https://www.nsx.com.na", region: "Afrique australe", note: "Très liée à Johannesburg : de nombreuses sociétés y sont cotées en double cotation." },
];

/** Fonctionnement : ordres (Règlement général BRVM, art. 42 à 50). */
export const ORDRE_MENTIONS = ["Le sens : achat ou vente", "Le titre concerné", "Le nombre de titres", "Une indication ou une limite de cours", "La durée de validité", "Les références du donneur d'ordres"];
export const ORDRE_PRIX = [
  { nom: "Ordre au mieux", def: "Aucune indication de prix : l'acheteur ne fixe pas de prix maximal, le vendeur pas de prix minimal. L'ordre est prioritaire, mais vous ne maîtrisez pas le prix d'exécution.", pour: "Une valeur très liquide, quand l'exécution compte plus que le prix.", risque: "Sur une valeur peu échangée, le prix payé peut être très éloigné du dernier cours." },
  { nom: "Ordre à cours limité", def: "Vous fixez le prix maximal accepté à l'achat ou le prix minimal accepté à la vente. Sans limite indiquée, ce type d'ordre est rejeté.", pour: "La plupart des cas, et toujours sur les valeurs peu liquides.", risque: "Si le marché n'atteint pas votre limite, l'ordre peut ne pas être exécuté." },
];
export const ORDRE_VALIDITE = [
  { nom: "Jour", def: "Présenté uniquement à la séance qui suit sa transmission à la SGI. C'est la validité appliquée par défaut." },
  { nom: "Mensuel", def: "Valable jusqu'à la dernière séance du mois civil au cours duquel il a été transmis." },
  { nom: "À date déterminée", def: "Valable jusqu'à la fin de la séance correspondant à la date indiquée." },
  { nom: "À exécution", def: "Sans limite de validité déclarée, mais présenté au marché pendant trois mois calendaires au plus." },
];
export const ORDRE_EXEC = [
  { nom: "Sans stipulation", def: "La quantité est un maximum : l'ordre peut être exécuté en plusieurs fois, partiellement." },
  { nom: "Tout ou rien", def: "L'ordre doit être servi en totalité, sinon il n'est pas exécuté." },
];
