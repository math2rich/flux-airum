import { tpl, toc, note, ctaBox, authorBox } from '../components.mjs';

const BOFIP = 'https://bofip.impots.gouv.fr/bofip/14834-PGP.html/identifiant=BOI-LETTRE-000280-20260909';

export default {
  slug: 'attestation-tva-taux-reduit',
  kind: 'article',
  navParent: '/guides',
  keyword: 'attestation TVA 10 %',
  title: 'Attestation TVA 10 % : une mention sur le devis suffit',
  description: "Depuis le 1er mars 2025, l'attestation de TVA à 10 % ou 5,5 % est remplacée par une mention sur le devis ou la facture. Modèles officiels, pièces à garder.",
  h1: 'Attestation de TVA à 10 % ou 5,5 % : ce qui a changé pour vos devis',
  published: '2026-10-01',
  modified: '2026-10-01',
  crumbs: [['Guides', '/guides'], ['Attestation de TVA à taux réduit']],
  contact: false,
  body: `
<article class="article-layout wrap">
  <header class="page-head">
    <h1>Attestation de TVA à 10 % ou 5,5 % : ce qui a changé pour vos devis</h1>
    {{meta}}
  </header>
  <div class="prose">
    <p class="lead">Si vous faites encore signer l'attestation simplifiée de TVA avant des travaux de rénovation, vous pouvez arrêter. Depuis le 1er mars 2025, elle n'est plus exigée : une mention sur le devis ou la facture la remplace. Voici ce qui a changé, les modèles de mention publiés par l'administration fiscale, et ce qu'il faut conserver.</p>
    ${toc([
      ['changement', 'Ce qui a changé le 1er mars 2025'],
      ['taux', 'Rappel : 10 %, 5,5 % ou 20 % ?'],
      ['modeles-devis', 'Les modèles de mention pour un devis'],
      ['modeles-facture', 'Les modèles de mention pour une facture'],
      ['conserver', 'Ce qu\'il faut conserver'],
      ['pratique', 'En pratique sur vos devis'],
    ])}

    <h2 id="changement">Ce qui a changé le 1er mars 2025</h2>
    <p>Jusque-là, pour appliquer un taux réduit de TVA sur des travaux dans un logement, le client devait remplir une attestation, le plus souvent l'attestation simplifiée (cerfa n° 1301-SD). La loi de finances pour 2025 a supprimé cette formalité.</p>
    <p>Désormais, le client certifie directement sur le devis ou sur la facture que les conditions du taux réduit sont remplies. Une mention écrite suffit : il n'y a plus de formulaire à part.</p>

    <h2 id="taux">Rappel : 10 %, 5,5 % ou 20 % ?</h2>
    <p>Les taux réduits concernent les logements achevés depuis plus de deux ans, que le client soit propriétaire, locataire ou occupant.</p>
    <ul>
      <li><strong>10 %</strong> pour les travaux d'amélioration, de transformation, d'aménagement et d'entretien.</li>
      <li><strong>5,5 %</strong> pour les travaux de rénovation énergétique.</li>
      <li><strong>20 %</strong> pour les travaux qui aboutissent à un immeuble neuf, ou qui augmentent la surface de plancher de plus de 10 %.</li>
    </ul>
    <p>Attention aux chaudières : depuis le 1er mars 2025, la fourniture et la pose d'une chaudière au gaz ou au fioul sont au taux normal de 20 %. Leur entretien reste à 10 %.</p>

    <h2 id="modeles-devis">Les modèles de mention pour un devis</h2>
    <p>L'administration fiscale publie des modèles. Ce sont des illustrations : la rédaction reste libre, à condition que la mention contienne tous les éléments nécessaires. Les voici tels quels, les pointillés étant remplacés par un champ à compléter.</p>
    ${tpl({
      id: 'mention-devis-10',
      kind: 'Mention',
      title: 'Devis, travaux à 10 %',
      text: "Je soussigné(e) [Nom, prénoms] certifie que les travaux réalisés concernent des locaux à usage d'habitation achevés depuis plus de deux ans et qu'ils n'auront pas pour effet, sur une période de deux ans au plus, de concourir à la production d'un immeuble neuf au sens du 2° du 2 du I de l'article 257 du CGI, ni d'entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10 %.",
    })}
    ${tpl({
      id: 'mention-devis-55',
      kind: 'Mention',
      title: 'Devis, rénovation énergétique à 5,5 %',
      text: "Je soussigné(e) [Nom, prénoms] certifie, en qualité de preneur de la prestation, que les travaux réalisés concernent des locaux à usage d'habitation achevés depuis plus de deux ans, qu'ils n'auront pas pour effet, sur une période de deux ans au plus, de concourir à la production d'un immeuble neuf au sens du 2° du 2 du I de l'article 257 du CGI, ni d'entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10 % et qu'ils ont la nature de travaux de rénovation énergétique.",
    })}

    <h2 id="modeles-facture">Les modèles de mention pour une facture</h2>
    <p>Sur une facture, le modèle prévoit que le client certifie « par le règlement de la présente facture ».</p>
    ${tpl({
      id: 'mention-facture-10',
      kind: 'Mention',
      title: 'Facture, travaux à 10 %',
      text: "Par le règlement de la présente facture, le client certifie, en qualité de preneur de la prestation, que les travaux réalisés concernent des locaux à usage d'habitation achevés depuis plus de deux ans, qu'ils n'ont pas eu pour effet, sur une période de deux ans au plus, de concourir à la production d'un immeuble neuf au sens du 2° du 2 du I de l'article 257 du CGI, ni d'entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10 %.",
    })}
    ${tpl({
      id: 'mention-facture-55',
      kind: 'Mention',
      title: 'Facture, rénovation énergétique à 5,5 %',
      text: "Par le règlement de la présente facture, le client certifie, en qualité de preneur de la prestation, que les travaux réalisés concernent des locaux à usage d'habitation achevés depuis plus de deux ans, qu'ils n'ont pas eu pour effet, sur une période de deux ans au plus, de concourir à la production d'un immeuble neuf au sens du 2° du 2 du I de l'article 257 du CGI, ni d'entraîner une augmentation de la surface de plancher des locaux existants supérieure à 10 % et qu'ils ont la nature de travaux de rénovation énergétique.",
    })}

    <h2 id="conserver">Ce qu'il faut conserver</h2>
    <ul>
      <li><strong>Vous</strong> : joignez une copie du devis ou de la facture portant la mention à votre comptabilité.</li>
      <li><strong>Votre client</strong> : il garde une copie jusqu'au 31 décembre de la cinquième année qui suit les travaux (taux de 10 %) ou l'émission de la facture (taux de 5,5 %).</li>
    </ul>

    <h2 id="pratique">En pratique sur vos devis</h2>
    <ul>
      <li>Ajoutez la mention à votre modèle de devis, juste au-dessus de la signature : le client signe le devis et la mention en même temps.</li>
      <li>Ajoutez la version « par le règlement de la présente facture » à votre modèle de facture.</li>
      <li>Vérifiez le taux ligne par ligne : sur un même chantier, la pose d'une chaudière au gaz est à 20 % et son entretien à 10 %.</li>
    </ul>
    ${note('Sources et précautions', `
    <ul>
      <li><a href="https://entreprendre.service-public.gouv.fr/actualites/A18088" rel="noopener" target="_blank">Taux réduits de TVA sur les travaux de rénovation : une simple mention suffit</a>, service-public.fr, 3 mars 2025.</li>
      <li><a href="https://www.impots.gouv.fr/professionnel/questions/quel-taux-de-tva-appliquer-pour-les-travaux-realises-dans-les-logements" rel="noopener" target="_blank">Quel taux de TVA appliquer pour les travaux réalisés dans les logements ?</a>, impots.gouv.fr.</li>
      <li><a href="${BOFIP}" rel="noopener" target="_blank">Modèles de mention valant certification (BOI-LETTRE-000280)</a>, Bulletin officiel des finances publiques, version du 9 septembre 2026.</li>
      <li>Loi n° 2025-127 du 14 février 2025 de finances pour 2025, article 41.</li>
    </ul>
    <p>Cette page résume des règles générales vérifiées le 1er octobre 2026. Elle ne remplace pas l'avis de votre expert-comptable, en particulier pour le choix du taux.</p>`, 'legal')}
    ${ctaBox({
      title: 'La mention directement dans vos devis',
      text: "Je peux intégrer la bonne mention à vos devis et factures, la faire signer sur téléphone sur le chantier, et classer le document signé avec votre comptabilité.",
      links: [
        { href: '/automatisation-facturation', label: "L'automatisation des devis et factures" },
        { href: '/contact', label: 'Me contacter' },
      ],
    })}
    ${authorBox()}
  </div>
</article>
`,
};
