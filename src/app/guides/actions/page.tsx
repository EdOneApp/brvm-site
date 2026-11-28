import Article from "@/components/Article";
export const metadata = { title: "Comprendre les actions", description: "Ce qu'est une action cotée à la BRVM, comment elle rapporte (dividendes, plus-values), comment lire un cours, un PER, une capitalisation, et quels sont les risques." };
export default function Page() {
  return (
    <Article
      eyebrow="Guide · Les actions"
      title="Une action, c'est un *morceau* d'entreprise."
      lead="Quand vous achetez une action de Sonatel, d'Orange Côte d'Ivoire ou d'une banque cotée, vous devenez copropriétaire de l'entreprise. Voici tout ce qu'il faut comprendre avant d'en acheter une."
      image="/media/phone-chart.jpg" imageAlt="Graphique boursier sur un téléphone"
      sections={[
        { id: "definition", titre: "Ce que vous achetez", corps: <>
          <p>Le capital d&apos;une société anonyme est divisé en parts égales : les <strong>actions</strong>. Une société qui a émis 100 millions d&apos;actions et dont vous détenez 1 000 titres vous appartient pour un cent-millième.</p>
          <p>Être actionnaire donne trois droits : un droit sur les bénéfices (le dividende, quand l&apos;assemblée décide d&apos;en verser un), un droit de vote en assemblée générale, et un droit à l&apos;information (rapports annuels, communiqués). À la BRVM, vos actions sont inscrites sur votre compte-titres auprès de votre SGI et conservées par le dépositaire central, le DC/BR.</p>
        </> },
        { id: "gagner", titre: "Comment une action rapporte", corps: <>
          <p><strong>Le dividende.</strong> Chaque année, après l&apos;approbation des comptes, l&apos;assemblée générale peut décider de distribuer une partie du bénéfice. Le montant par action est annoncé dans un communiqué ; il est versé, après retenue fiscale, sur votre compte espèces. Le rapport entre le dividende et le cours s&apos;appelle le <strong>rendement</strong>.</p>
          <p><strong>La plus-value.</strong> Si vous revendez plus cher que vous n&apos;avez acheté, la différence est une plus-value. L&apos;inverse est une moins-value. Le cours dépend de l&apos;offre et de la demande, elles-mêmes guidées par les résultats de la société, ses perspectives et le climat économique.</p>
          <p>Sur le long terme, ce sont souvent les dividendes réinvestis qui font l&apos;essentiel de la performance. C&apos;est ce que mesure l&apos;indice <em>BRVM Composite Total Return</em>.</p>
        </> },
        { id: "lire", titre: "Lire une fiche de cours", corps: <>
          <ul>
            <li><strong>Le cours</strong> : le prix de la dernière transaction, en francs CFA.</li>
            <li><strong>La variation</strong> : l&apos;écart avec le cours de référence de la séance précédente.</li>
            <li><strong>La capitalisation</strong> : cours × nombre d&apos;actions. C&apos;est la valeur de l&apos;entreprise en bourse.</li>
            <li><strong>Le volume et la valeur échangée</strong> : combien de titres, et pour combien de francs, ont changé de mains. C&apos;est le thermomètre de la liquidité.</li>
            <li><strong>Le PER</strong> : le cours divisé par le bénéfice par action. Il dit combien d&apos;années de bénéfices le marché « paie ». À comparer entre sociétés d&apos;un même secteur, jamais seul.</li>
          </ul>
          <p>Sur Xofa, chaque fiche ajoute des calculs sur l&apos;historique collecté : performance sur 5, 22 et 66 séances, volatilité, pire repli, RSI et bêta face au BRVM Composite.</p>
        </> },
        { id: "secteurs", titre: "Les sept secteurs de la cote", corps: <>
          <p>Depuis le 2 janvier 2025, la BRVM classe les sociétés en sept secteurs, chacun avec son indice : <strong>Services financiers</strong> (banques, holdings bancaires, crédit-bail), <strong>Télécommunications</strong>, <strong>Consommation de base</strong> (agro-industrie, boissons, produits alimentaires), <strong>Consommation discrétionnaire</strong> (distribution automobile, restauration, édition…), <strong>Industriels</strong> (emballage, câbles, logistique, BTP), <strong>Énergie</strong> (distribution de carburants, bitumes) et <strong>Services publics</strong> (eau, électricité).</p>
          <p>Les banques forment le groupe le plus nombreux ; les opérateurs télécoms figurent parmi les plus grosses capitalisations. Diversifier entre secteurs, c&apos;est ne pas dépendre d&apos;une seule activité.</p>
        </> },
        { id: "risques", titre: "Les risques, sans détour", corps: <>
          <ul>
            <li><strong>Le risque de perte</strong> : un cours peut baisser durablement, et une société peut faire faillite. On ne place en actions que de l&apos;argent dont on n&apos;a pas besoin à court terme.</li>
            <li><strong>Le risque de liquidité</strong> : certaines valeurs s&apos;échangent peu. Revendre vite peut obliger à baisser son prix. Préférez les ordres à cours limité.</li>
            <li><strong>Le risque de concentration</strong> : tout miser sur un titre, c&apos;est lier son épargne au destin d&apos;une seule entreprise.</li>
            <li><strong>Les opérations sur titres</strong> : un fractionnement change le cours affiché sans changer la valeur de ce que vous possédez. Xofa ajuste ses graphiques quand il en détecte un.</li>
          </ul>
        </> },
        { id: "acheter", titre: "Acheter sa première action", corps: <>
          <p>Il faut un compte-titres ouvert auprès d&apos;une <a href="/sgi">SGI agréée</a>. Vous lui transmettez un ordre qui précise le titre, la quantité, une limite de prix et une durée de validité. La SGI le présente à la séance suivante ; une fois exécuté, le règlement-livraison intervient en trois jours ouvrés. Tout est détaillé dans <a href="/ordres">notre guide des ordres</a>.</p>
        </> },
      ]}
      next={[{ href: "/guides/obligations", label: "Comprendre les obligations" }, { href: "/societes", label: "Les sociétés cotées" }, { href: "/simulateur", label: "Simuler un placement" }]}
    />
  );
}
