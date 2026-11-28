import soc from "@/data/societes.json";
import inter from "@/data/intervenants.json";
import { PROFILS } from "@/data/profils";

export type Societe = { pays: string; secteur: string; activite: string; introduction?: string; site?: string; fiche?: string; nomComplet?: string };
export const SOCIETES = soc as Record<string, Societe>;
export const societe = (code: string) => SOCIETES[code] || null;
export const profil = (code: string) => PROFILS[code] || null;
export type Intervenant = { nom: string; pays: string; adresse: string; bp: string; tel: string; email: string; site: string };
export const SGI = (inter as { sgi: Intervenant[] }).sgi;
export const SGO = (inter as { sgo: Intervenant[] }).sgo;
export const SECTEURS = ["Services financiers", "Télécommunications", "Consommation de base", "Consommation discrétionnaire", "Industriels", "Énergie", "Services publics"];
export const SECT_COL: Record<string, string> = { "Services financiers": "#7b6dff", "Télécommunications": "#ff8a3d", "Consommation de base": "#2fdc8f", "Consommation discrétionnaire": "#ffb27a", "Industriels": "#a59cff", "Énergie": "#ff5a74", "Services publics": "#5ad1ff" };
export const SECT_INDEX: Record<string, string> = { "Services financiers": "SECT_SF", "Télécommunications": "SECT_TEL", "Consommation de base": "SECT_CDB", "Consommation discrétionnaire": "SECT_CD", "Industriels": "SECT_IND", "Énergie": "SECT_ENE", "Services publics": "SECT_SP" };
const IDX: Record<string, string> = { BRVMC: "BRVM Composite", BRVM30: "BRVM 30", BRVMPRESTIGE: "BRVM Prestige", BRVMPRINCIPAL: "BRVM Principal", SECT_CDB: "Consommation de base", SECT_CD: "Consommation discrétionnaire", SECT_ENE: "Énergie", SECT_IND: "Industriels", SECT_SF: "Services financiers", SECT_SP: "Services publics", SECT_TEL: "Télécommunications", TR_COMPOSITE: "Composite Total Return" };
export const indexName = (code: string, nom?: string) => IDX[code] || (nom || code).replace(/^BRVM\s*[-–]\s*/, "");
export function obligationType(code: string): "etat" | "titrisation" | "institution" {
  if (/^(EO|TP|SUK)/.test(code)) return "etat";
  if (/^F/.test(code)) return "titrisation";
  return "institution";
}
export const OBL_LABEL = { etat: "État / Trésor public", titrisation: "Titrisation (FCTC)", institution: "Institution / Privée" };
