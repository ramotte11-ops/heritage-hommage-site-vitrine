import styles from "./HeritageContact.module.scss";
import { CONTACT_EMAIL } from "./heritage-links";

// Section « Contact » HERITAGE — remplace sur /index-09 le formulaire Reeni
// (components/common/Contact.jsx, laissé intact pour les autres pages).
// Pas de formulaire ni de stockage : le bouton ouvre la messagerie du visiteur
// vers l'adresse officielle (heritage-links.js).

export default function HeritageContact({ textes }) {
  const inner = (
    <span className="icon-reverse-wrapper">
      <span className="btn-text">{textes.bouton}</span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
    </span>
  );

  return (
    <section
      className={`tmp-section-gap ${styles.contact}`}
      id="contact"
      aria-labelledby="contact-titre"
    >
      <div className="container">
        <div className="section-head mb--0">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id="contact-titre"
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
          <p className="description section-sm tmp-scroll-trigger tmp-fade-in animation-order-3">
            {textes.description}
          </p>
        </div>

        <div className={`tmp-scroll-trigger tmp-fade-in animation-order-4 ${styles.action}`}>
          <a
            className="tmp-btn hover-icon-reverse radius-round"
            href={`mailto:${CONTACT_EMAIL}`}
          >
            {inner}
          </a>
        </div>
      </div>
    </section>
  );
}
