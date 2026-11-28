import Link from "next/link";
import { Reveal } from "@/components/ui";
export const metadata = { title: "Sources et méthode", description: "D'où viennent les données de Xofa et comment elles sont calculées." };
export default function Page() {
  return (
    <div className="legal prose">
      <Reveal><span className="eyebrow">Transparence</span><h1>Sources et méthode</h1></Reveal>
      <h2>Les données de marché</h2>
      <p>Les cours, volumes, capitalisations, PER, indices et lignes obligataires proviennent des pages publiques de <a href="https://www.brvm.org" target="_blank" rel="noopener">brvm.org</a>. Un robot les relève automatiquement et les ajoute à un historique stocké dans trois fichiers publics, que le site lit directement depuis votre navigateur. Si ces fichiers sont inaccessibles, Xofa affiche le dernier instantané embarqué et le signale.</p>
      <p>Xofa retire de ses graphiques les jours sans séance (week-ends et jours fériés réenregistrés à l&apos;identique). La capitalisation totale, la valeur échangée et le nombre de hausses et de baisses sont recalculés à partir des derniers cours de chaque société.</p>
      <h2>Les calculs</h2>
      <ul>
        <li><strong>Performances</strong> : variation entre le dernier cours et celui d&apos;il y a N séances historisées.</li>
        <li><strong>Volatilité</strong> : écart-type des rendements logarithmiques quotidiens, annualisé sur 250 séances.</li>
        <li><strong>RSI</strong> : méthode de Wilder sur 14 séances. <strong>Bêta et corrélation</strong> : rendements quotidiens face au BRVM Composite, sur les dates communes.</li>
        <li><strong>Bons plans</strong> : score indicatif détaillé sur la <Link href="/bons-plans">page dédiée</Link>.</li>
        <li><strong>Simulations</strong> : calculs illustratifs, hors fiscalité et hors une partie des frais.</li>
      </ul>
      <h2>Les contenus éditoriaux</h2>
      <ul>
        <li>Secteurs des sociétés : nomenclature officielle de la BRVM (pages de cotation par secteur).</li>
        <li>Dates d&apos;introduction et sites officiels : fiches émetteurs de brvm.org.</li>
        <li>SGI et SGO : annuaire des intervenants publié par la BRVM, relevé le 28 novembre 2026. L&apos;agrément fait foi auprès de l&apos;AMF-UMOA.</li>
        <li>Chronologie : page « Historique » de brvm.org et avis de la BRVM.</li>
        <li>Ordres de bourse : Règlement général de la BRVM, version de février 2020.</li>
        <li>Bourses africaines : sites officiels des bourses ; uniquement des faits de structure.</li>
      </ul>
      <h2>Les médias</h2>
      <p>Les photographies et vidéos d&apos;illustration proviennent de banques d&apos;images sous licence libre d&apos;usage commercial (Unsplash, Pexels). Elles ne représentent pas les sociétés cotées.</p>
      <h2>Limites</h2>
      <p>Xofa n&apos;est pas affilié à la BRVM. Le Bulletin Officiel de la Cote reste la seule référence légale. Rien sur ce site n&apos;est un conseil en investissement.</p>
    </div>
  );
}
