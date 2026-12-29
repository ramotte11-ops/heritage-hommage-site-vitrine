import styles from "./HeritageCommitment.module.scss";
import { builderCreateUrl } from "./heritage-links";

// Section « L'engagement HERITAGE » — remplace sur /index-09 la section des
// trois offres (HeritageOffers, conservée dans le dépôt). Décision PO : parler
// d'abord de l'accès gratuit au Builder unique, pas d'achat.
//
// V1.1 (retour PO) : même langage que « Comment ça marche » — en-tête Reeni
// (intitulé, titre, description), carte noir ardoise --color-gray-2 sans
// teinte ni lumière, champagne réservé aux accents (filets, icônes, numéros,
// bouton). Accent champagne via --color-primary, redéfinie localement.

// Icônes des trois étapes ; leurs textes : textes.engagement.etapes.
const ICONS = ["fa-pen-nib", "fa-eye", "fa-share-nodes"];

function StartButton({ label, href }) {
  const className = `tmp-btn hover-icon-reverse radius-round ${styles.button}`;
  const inner = (
    <span className="icon-reverse-wrapper">
      <span className="btn-text">{label}</span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
    </span>
  );
  return (
    <a className={className} href={href}>
      {inner}
    </a>
  );
}

export default function HeritageCommitment({ langue, textes }) {
  return (
    <section
      className={`our-price-plan-area tmp-section-gapTop ${styles.commitment}`}
      id="engagement"
      aria-labelledby="engagement-titre"
    >
      <div className="container">
        <div className="section-head mb--50">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id="engagement-titre"
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
          <p className="description section-sm tmp-scroll-trigger tmp-fade-in animation-order-3">
            {textes.description}
          </p>
        </div>

        {/* Carte unique, surface des cartes « Comment ça marche » */}
        <div
          className={`education-experience-card tmp-scroll-trigger tmp-fade-in animation-order-4 ${styles.panel}`}
        >
          <ol className={styles.steps}>
            {textes.etapes.map((step, index) => (
              <li key={step.titre} className={styles.step}>
                <span className={styles.icon} aria-hidden="true">
                  <i className={`fa-regular ${ICONS[index]}`} />
                </span>
                <span className={`edu-sub-title ${styles.stepNumber}`} aria-hidden="true">
                  0{index + 1}
                </span>
                <h3 className={`edu-title ${styles.stepTitle}`}>{step.titre}</h3>
                <p className={`edu-para ${styles.stepText}`}>{step.texte}</p>
              </li>
            ))}
          </ol>

          <div className={styles.cta}>
            <StartButton label={textes.commencer} href={builderCreateUrl(langue)} />
            <p className={styles.note}>{textes.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
