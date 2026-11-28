/**
 * Présentations éditoriales des sociétés cotées : métiers et services, sans
 * chiffre. Les chiffres (cours, capitalisation, PER, volumes) viennent
 * uniquement des données de marché ; la date d'introduction vient de la fiche
 * émetteur officielle de brvm.org (src/data/societes.json).
 */
export type Profil = { texte: string; services: string[] };

const banque = (pays: string, extra = ""): Profil => ({
  texte: `Banque commerciale implantée ${pays}, au service des particuliers, des professionnels, des PME et des grandes entreprises.${extra}`,
  services: ["Comptes et épargne", "Crédits aux particuliers et aux entreprises", "Financement du commerce extérieur", "Banque digitale et monétique"],
});
const boa = (pays: string): Profil => banque(pays, " Elle fait partie du réseau Bank of Africa, présent dans une vingtaine de pays du continent.");

export const PROFILS: Record<string, Profil> = {
  ABJC: { texte: "Servair Abidjan prépare et livre les repas servis à bord des avions au départ de l'aéroport international Félix-Houphouët-Boigny. C'est l'un des rares acteurs de la restauration aérienne cotés en Afrique de l'Ouest.", services: ["Restauration à bord", "Logistique et chargement des plateaux", "Prestations aux compagnies aériennes"] },
  BBGC: { texte: "Bridge Bank Group Côte d'Ivoire est une banque commerciale ivoirienne tournée vers les entreprises, les PME et les particuliers, avec une offre de banque au quotidien et de financement.", services: ["Banque des entreprises", "Banque des particuliers", "Financements et crédits", "Services digitaux"] },
  BICB: banque("au Bénin"),
  BICC: banque("en Côte d'Ivoire", " C'est l'une des plus anciennes banques du pays."),
  BNBC: { texte: "Bernabé Côte d'Ivoire distribue de la quincaillerie, des matériaux de construction, de l'outillage et des équipements pour les professionnels du bâtiment, de l'industrie et les particuliers.", services: ["Quincaillerie et outillage", "Matériaux de construction", "Équipements industriels"] },
  BOAB: boa("au Bénin"), BOABF: boa("au Burkina Faso"), BOAC: boa("en Côte d'Ivoire"), BOAM: boa("au Mali"), BOAN: boa("au Niger"), BOAS: boa("au Sénégal"),
  CABC: { texte: "Sicable fabrique des câbles et fils électriques destinés au bâtiment, aux réseaux de distribution d'énergie et à l'industrie.", services: ["Câbles d'énergie", "Fils pour le bâtiment", "Câbles industriels"] },
  CBIBF: banque("au Burkina Faso", " Elle appartient au groupe Coris, présent dans plusieurs pays de l'UEMOA."),
  CFAC: { texte: "CFAO Motors Côte d'Ivoire distribue des véhicules neufs particuliers et utilitaires de plusieurs marques, avec l'après-vente, les pièces détachées et les solutions de mobilité associées.", services: ["Véhicules neufs", "Après-vente et pièces", "Solutions de mobilité"] },
  CIEC: { texte: "La Compagnie Ivoirienne d'Électricité assure, dans le cadre d'une concession de service public, la distribution et la commercialisation de l'électricité en Côte d'Ivoire.", services: ["Distribution d'électricité", "Gestion de la clientèle", "Exploitation du réseau"] },
  ECOC: banque("en Côte d'Ivoire", " Elle appartient au groupe panafricain Ecobank."),
  ETIT: { texte: "Ecobank Transnational Incorporated, basée à Lomé, est la société holding du groupe bancaire panafricain Ecobank, présent dans plus de trente pays africains. Elle est cotée sur plusieurs bourses du continent.", services: ["Banque de détail", "Banque des entreprises et d'investissement", "Paiements et banque digitale"] },
  FTSC: { texte: "Filtisac fabrique des emballages en fibres, notamment des sacs utilisés pour le conditionnement et l'exportation des produits agricoles comme le cacao et le café.", services: ["Sacs en fibres naturelles", "Emballages synthétiques", "Emballages pour l'agro-industrie"] },
  LNBB: { texte: "La Loterie Nationale du Bénin organise et commercialise les jeux de hasard au Bénin : loteries, paris et jeux instantanés.", services: ["Loteries", "Paris", "Jeux instantanés"] },
  NEIC: { texte: "NEI-CEDA édite et diffuse des livres en Côte d'Ivoire : manuels scolaires, ouvrages parascolaires, littérature générale et jeunesse.", services: ["Manuels scolaires", "Littérature", "Diffusion et distribution"] },
  NSBC: banque("en Côte d'Ivoire", " Elle fait partie du groupe NSIA, actif dans la banque et l'assurance."),
  NTLC: { texte: "Nestlé Côte d'Ivoire, filiale du groupe Nestlé, produit et commercialise des produits alimentaires et des boissons pour le marché ivoirien et la sous-région.", services: ["Produits alimentaires", "Boissons", "Culinaire"] },
  ONTBF: { texte: "Onatel, opérateur historique des télécommunications du Burkina Faso, exploite la marque Moov Africa pour la téléphonie mobile, fixe, l'internet et le paiement mobile.", services: ["Téléphonie mobile et fixe", "Internet", "Paiement mobile"] },
  ORAC: { texte: "Orange Côte d'Ivoire est l'un des principaux opérateurs de télécommunications du pays : téléphonie mobile, internet fixe et mobile, services aux entreprises et argent mobile.", services: ["Téléphonie mobile", "Internet fixe et mobile", "Orange Money", "Services aux entreprises"] },
  ORGT: { texte: "Oragroup, basée à Lomé, est la holding du réseau bancaire Orabank, présent dans plusieurs pays d'Afrique de l'Ouest et du Centre.", services: ["Banque de détail", "Banque des entreprises", "Services financiers régionaux"] },
  PALC: { texte: "Palmci produit de l'huile de palme en Côte d'Ivoire à partir de ses plantations et de celles de planteurs villageois, qu'elle transforme dans ses huileries.", services: ["Plantations de palmiers", "Huile de palme brute", "Achat aux planteurs villageois"] },
  PRSC: { texte: "Tractafric Motors Côte d'Ivoire distribue des véhicules, des camions et des engins, avec les services d'après-vente et de pièces de rechange.", services: ["Véhicules et camions", "Engins", "Après-vente"] },
  SAFC: { texte: "La SAFCA propose du crédit-bail et des financements, notamment pour l'acquisition de véhicules et d'équipements par les entreprises et les particuliers.", services: ["Crédit-bail", "Financement automobile", "Financement d'équipements"] },
  SCRC: { texte: "Sucrivoire produit du sucre de canne en Côte d'Ivoire, de la culture de la canne à la transformation en sucrerie.", services: ["Culture de la canne", "Production de sucre", "Distribution"] },
  SDCC: { texte: "La SODECI assure, dans le cadre d'une concession de service public, la production et la distribution d'eau potable en Côte d'Ivoire, ainsi que des activités d'assainissement.", services: ["Production d'eau potable", "Distribution", "Assainissement"] },
  SDSC: { texte: "Africa Global Logistics Côte d'Ivoire est un acteur de la logistique et du transport : transit, manutention, logistique portuaire et solutions de transport multimodal.", services: ["Transit et dédouanement", "Logistique portuaire", "Transport multimodal"] },
  SEMC: { texte: "Eviosys Packaging SIEM fabrique des emballages métalliques, comme les boîtes de conserve, pour l'industrie agroalimentaire.", services: ["Boîtes métalliques", "Emballages pour l'agroalimentaire"] },
  SGBC: banque("en Côte d'Ivoire", " C'est l'une des plus grandes banques du pays par la taille de son bilan."),
  SHEC: { texte: "Vivo Energy Côte d'Ivoire distribue des carburants et des lubrifiants sous la marque Shell, à travers un réseau de stations-service et des ventes aux entreprises.", services: ["Stations-service", "Lubrifiants", "Carburants pour les entreprises"] },
  SIBC: banque("en Côte d'Ivoire", " Elle fait partie du groupe marocain Attijariwafa bank."),
  SICC: { texte: "La SICOR transforme la noix de coco en produits comme le coco râpé, destinés à l'industrie alimentaire.", services: ["Coco râpé", "Produits dérivés de la noix de coco"] },
  SIVC: { texte: "Erium Côte d'Ivoire produit et distribue des gaz industriels et médicaux, comme l'oxygène et l'azote, pour l'industrie et les établissements de santé.", services: ["Gaz industriels", "Gaz médicaux", "Équipements associés"] },
  SLBC: { texte: "Solibra produit et commercialise des bières, des boissons gazeuses et des eaux en Côte d'Ivoire.", services: ["Bières", "Boissons gazeuses", "Eaux"] },
  SMBC: { texte: "La Société Multinationale de Bitumes produit des bitumes, utilisés notamment pour la construction et l'entretien des routes, à Abidjan.", services: ["Bitumes routiers", "Produits pétroliers spéciaux"] },
  SNTS: { texte: "Sonatel, opérateur historique du Sénégal et filiale du groupe Orange, est présente au Sénégal et dans plusieurs pays voisins. C'est l'une des plus grosses capitalisations de la BRVM.", services: ["Téléphonie mobile et fixe", "Internet", "Orange Money", "Services aux entreprises"] },
  SOGC: { texte: "La SOGB exploite des plantations d'hévéas et de palmiers dans le sud-ouest de la Côte d'Ivoire et produit du caoutchouc naturel et de l'huile de palme.", services: ["Caoutchouc naturel", "Huile de palme", "Plantations"] },
  SPHC: { texte: "La SAPH produit du caoutchouc naturel en Côte d'Ivoire, à partir de ses plantations d'hévéas et du latex acheté aux planteurs villageois.", services: ["Plantations d'hévéas", "Caoutchouc naturel", "Achat aux planteurs"] },
  STAC: { texte: "La SETAO est une entreprise de bâtiment et de travaux publics en Côte d'Ivoire.", services: ["Bâtiment", "Travaux publics", "Génie civil"] },
  STBC: { texte: "La SITAB fabrique et commercialise des cigarettes en Côte d'Ivoire.", services: ["Fabrication de cigarettes", "Distribution"] },
  TTLC: { texte: "TotalEnergies Marketing Côte d'Ivoire distribue des carburants, des lubrifiants et du gaz à travers son réseau de stations-service et ses ventes aux professionnels.", services: ["Stations-service", "Lubrifiants", "Gaz", "Ventes aux entreprises"] },
  TTLS: { texte: "TotalEnergies Marketing Sénégal distribue des carburants, des lubrifiants et du gaz au Sénégal, via son réseau de stations-service et ses ventes aux professionnels.", services: ["Stations-service", "Lubrifiants", "Gaz", "Ventes aux entreprises"] },
  UNLC: { texte: "Unilever Côte d'Ivoire fabrique et commercialise des produits d'hygiène, d'entretien et de grande consommation.", services: ["Hygiène et soins", "Entretien de la maison", "Produits de grande consommation"] },
  UNXC: { texte: "Uniwax fabrique en Côte d'Ivoire des tissus imprimés de type wax, très présents dans la mode et les cérémonies en Afrique de l'Ouest.", services: ["Tissus wax", "Tissus imprimés", "Distribution"] },
};
