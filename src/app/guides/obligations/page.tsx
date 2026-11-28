import Article from "@/components/Article";
export const metadata = { title: "Comprendre les obligations", description: "Obligations d'État et d'entreprises à la BRVM : coupon, valeur nominale, échéance, amortissement, coupon couru, rendement et risques." };
export default function Page() {
  return (
    <Article
      eyebrow="Guide · Les obligations"
      title="Une obligation, c'est un *prêt* qui rapporte."
      lead="Les États de l'Union, des institutions et des entreprises empruntent sur le marché financier régional. En achetant une obligation, vous leur prêtez de l'argent contre des intérêts réguliers."
      image="/media/meeting.jpg" imageAlt="Réunion de travail autour d'une table"
      sections={[
        { id: "principe", titre: "Le principe", corps: <>
          <p>Un émetteur (un Trésor public, une banque régionale, une entreprise) a besoin de financement. Plutôt que d&apos;emprunter à une seule banque, il émet des <strong>obligations</strong> que des milliers d&apos;investisseurs achètent. Chacune a une <strong>valeur nominale</strong>, souvent 10 000 FCFA à la BRVM, un <strong>taux de coupon</strong> et une <strong>échéance</strong>.</p>
          <p>Exemple : une obligation de 10 000 FCFA à 6,50 % sur 5 ans verse 650 FCFA d&apos;intérêts bruts par an, puis rembourse le capital selon le plan prévu.</p>
        </> },
        { id: "remboursement", titre: "Comment le capital est remboursé", corps: <>
          <ul>
            <li><strong>In fine</strong> : tout le capital est remboursé à l&apos;échéance ; vous percevez des coupons constants jusque-là.</li>
            <li><strong>Amortissement constant</strong> : une fraction du capital est remboursée chaque année ; les coupons baissent au fil du temps puisqu&apos;ils portent sur le capital restant dû.</li>
            <li><strong>Avec différé</strong> : les premières années, seuls les intérêts sont versés, puis l&apos;amortissement commence.</li>
          </ul>
          <p>La note d&apos;information de chaque emprunt fixe ces règles. Notre <a href="/simulateur#obligation">simulateur</a> calcule l&apos;échéancier dans les cas simples.</p>
        </> },
        { id: "cours", titre: "Cours, coupon couru et prix payé", corps: <>
          <p>Une fois cotée, une obligation s&apos;échange sur le marché secondaire. Son <strong>cours</strong> est exprimé « pied de coupon », c&apos;est-à-dire hors intérêts accumulés. L&apos;acheteur paie en plus le <strong>coupon couru</strong> : la part d&apos;intérêts accumulée depuis le dernier paiement, qui revient au vendeur.</p>
          <p>Sur chaque fiche obligataire de Xofa, vous trouvez le cours, le coupon couru, la date et le montant du dernier paiement, et le prix total à payer.</p>
        </> },
        { id: "types", titre: "Qui emprunte à la BRVM", corps: <>
          <ul>
            <li><strong>Les États</strong> de l&apos;UEMOA, via leurs Trésors publics, pour financer budgets et investissements.</li>
            <li><strong>Les institutions régionales</strong> et des <strong>entreprises</strong>, pour financer leurs projets.</li>
            <li><strong>Les fonds de titrisation (FCTC)</strong>, qui transforment des créances, souvent bancaires, en titres négociables.</li>
            <li><strong>Les sukuk</strong>, conformes à la finance islamique : le porteur reçoit une part des revenus d&apos;un actif plutôt qu&apos;un intérêt.</li>
          </ul>
        </> },
        { id: "risques", titre: "Les risques à connaître", corps: <>
          <ul>
            <li><strong>Le risque de crédit</strong> : l&apos;émetteur peut payer en retard ou ne pas rembourser. La notation, quand elle existe, aide à l&apos;évaluer.</li>
            <li><strong>Le risque de taux</strong> : si les taux montent, les obligations existantes, moins rémunératrices, valent moins sur le marché.</li>
            <li><strong>Le risque de liquidité</strong> : beaucoup de lignes s&apos;échangent rarement. Mieux vaut prévoir de les garder jusqu&apos;à l&apos;échéance.</li>
            <li><strong>La fiscalité</strong> : une retenue sur les intérêts s&apos;applique selon le pays et l&apos;emprunt. La note d&apos;information en précise le régime.</li>
          </ul>
        </> },
      ]}
      next={[{ href: "/obligations", label: "Les obligations cotées" }, { href: "/opcvm", label: "Investir via un fonds" }, { href: "/guides/actions", label: "Comprendre les actions" }]}
    />
  );
}
