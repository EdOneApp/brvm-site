"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PageHero, Reveal } from "@/components/ui";

const QA: [string, string, React.ReactNode][] = [
  ["Bases", "Qu'est-ce que la BRVM ?", <>La Bourse Régionale des Valeurs Mobilières, commune aux huit pays de l&apos;UEMOA, avec son siège à Abidjan. On y achète et vend des actions de sociétés et des obligations, en franc CFA. <Link href="/brvm">En savoir plus</Link>.</>],
  ["Bases", "Faut-il habiter en Côte d'Ivoire pour investir ?", <>Non. La BRVM est régionale : un investisseur de n&apos;importe quel pays de l&apos;Union passe par une SGI, et chaque pays membre dispose d&apos;une antenne nationale de bourse. Les investisseurs de la diaspora ou étrangers peuvent aussi ouvrir un compte auprès d&apos;une SGI, selon les conditions qu&apos;elle fixe.</>],
  ["Bases", "Quelle différence entre une action et une obligation ?", <>L&apos;action fait de vous copropriétaire d&apos;une société (dividendes, plus-values, risque plus élevé). L&apos;obligation fait de vous prêteur (coupons, remboursement prévu, risque en général plus faible). <Link href="/guides/actions">Les actions</Link> · <Link href="/guides/obligations">les obligations</Link>.</>],
  ["Démarrer", "Par qui dois-je passer ?", <>Par une SGI (Société de Gestion et d&apos;Intermédiation) agréée : c&apos;est la seule habilitée à transmettre vos ordres à la BRVM. <Link href="/sgi">L&apos;annuaire des SGI</Link>.</>],
  ["Démarrer", "Combien faut-il pour commencer ?", <>Il n&apos;y a pas de minimum fixé par la bourse : vous pouvez acheter une seule action, au prix du cours. En pratique, chaque SGI fixe ses propres conditions d&apos;ouverture de compte et ses frais : avec de très petits montants, les frais pèsent lourd. Demandez le barème avant d&apos;ouvrir un compte.</>],
  ["Démarrer", "Quels documents faut-il pour ouvrir un compte ?", <>Ils varient selon la SGI. Comptez en général une pièce d&apos;identité, un justificatif de domicile et la convention de compte à signer. Votre SGI vous donnera la liste exacte.</>],
  ["Démarrer", "Puis-je investir sans choisir moi-même les titres ?", <>Oui, avec un fonds (FCP ou SICAV) géré par une SGO, ou avec un mandat de gestion confié à votre SGI. <Link href="/opcvm">FCP, SICAV et OPCVM</Link>.</>],
  ["Ordres", "Comment acheter une action ?", <>Vous transmettez un ordre à votre SGI : le titre, le sens (achat), la quantité, une limite de prix et une durée de validité. Sans indication de validité, l&apos;ordre est « jour ». <Link href="/ordres">Tout sur les ordres</Link>.</>],
  ["Ordres", "Au mieux ou à cours limité ?", <>L&apos;ordre au mieux s&apos;exécute quel que soit le prix ; l&apos;ordre à cours limité fixe un prix maximum à l&apos;achat ou minimum à la vente. Sur une valeur peu échangée, le cours limité évite de mauvaises surprises.</>],
  ["Ordres", "Quand mes titres sont-ils à moi ?", <>Dès l&apos;exécution, la transaction est acquise ; le règlement-livraison par le DC/BR intervient trois jours ouvrés plus tard (T+3, depuis 2007).</>],
  ["Revenus", "Comment reçoit-on un dividende ?", <>Quand l&apos;assemblée générale décide d&apos;un dividende, il est versé, après retenue fiscale, sur le compte espèces associé à votre compte-titres. La date et le montant sont annoncés par la société.</>],
  ["Revenus", "Les dividendes sont-ils garantis ?", <>Non. Une société peut réduire ou supprimer son dividende selon ses résultats et ses besoins. Les dividendes passés ne garantissent pas les dividendes futurs.</>],
  ["Revenus", "Combien peut-on gagner ?", <>Personne ne peut le promettre. Le <Link href="/simulateur">simulateur</Link> permet de rejouer un placement sur l&apos;historique réel ou de tester des hypothèses, à titre purement illustratif.</>],
  ["Risques", "Peut-on perdre de l'argent ?", <>Oui. Un cours peut baisser, une société peut traverser des difficultés, un émetteur peut faire défaut. Diversifiez, gardez une épargne disponible à côté et investissez sur un horizon long.</>],
  ["Risques", "Que veut dire « valeur peu liquide » ?", <>Une valeur qui s&apos;échange rarement : il peut être difficile d&apos;acheter ou de vendre sans faire bouger le prix. La valeur échangée par séance, sur chaque fiche Xofa, vous l&apos;indique.</>],
  ["Risques", "Comment vérifier qu'un intermédiaire est sérieux ?", <>Vérifiez qu&apos;il figure sur la liste des intervenants agréés publiée par l&apos;AMF-UMOA. Méfiez-vous des promesses de gains rapides et garantis, et des sollicitations sur les réseaux sociaux.</>],
  ["Xofa", "D'où viennent les chiffres de Xofa ?", <>Des pages publiques de brvm.org, relevées automatiquement et historisées. Seul le Bulletin Officiel de la Cote fait foi. <Link href="/sources">Sources et méthode</Link>.</>],
  ["Xofa", "Les « bons plans » sont-ils des conseils ?", <>Non. C&apos;est un score indicatif calculé sur des données publiques, avec une méthode affichée. Un point de départ pour votre analyse, rien de plus. <Link href="/bons-plans">La méthode</Link>.</>],
  ["Xofa", "Où sont stockées les données de « Mon portefeuille » ?", <>Dans un fichier privé de votre propre Google Drive, que seul Xofa peut lire une fois que vous vous êtes connecté. Ce n&apos;est pas un compte-titres. <Link href="/politique-confidentialite">Confidentialité</Link>.</>],
  ["Xofa", "Qui est Kauri ?", <>Le petit robot en bas à droite. Il répond à vos questions à partir des données de marché et des contenus de Xofa, directement dans votre navigateur. Il ne donne pas de conseil personnalisé.</>],
];
const CATS = Array.from(new Set(QA.map(q => q[0])));

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const [cat, setCat] = useState("");
  return (
    <>
      <PageHero eyebrow="Questions fréquentes" title="Vos questions, *nos* *réponses.*" lead="Les vingt questions que l'on se pose avant de faire le premier pas à la BRVM, avec des réponses courtes et des liens pour aller plus loin." />
      <div className="filters"><button className={`chip${!cat ? " active" : ""}`} onClick={() => setCat("")}>Toutes</button>{CATS.map(c => <button key={c} className={`chip${cat === c ? " active" : ""}`} onClick={() => setCat(c)}>{c}</button>)}</div>
      <div className="faq">
        {QA.map(([c, q, a], i) => (!cat || cat === c) && (
          <Reveal key={q} delay={Math.min(i, 6) * 0.03}>
            <button className={`faq-q${open === i ? " open" : ""}`} onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span><span>{q}</span><i aria-hidden="true">+</i>
            </button>
            <AnimatePresence initial={false}>
              {open === i && <motion.div className="faq-a prose" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}><p>{a}</p></motion.div>}
            </AnimatePresence>
          </Reveal>
        ))}
      </div>
    </>
  );
}
