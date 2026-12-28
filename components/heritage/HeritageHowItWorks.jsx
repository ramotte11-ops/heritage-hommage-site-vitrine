import { Playfair_Display } from "next/font/google";
import styles from "./HeritageHowItWorks.module.scss";

// Section « Comment ça marche » — transformation HERITAGE de la section Reeni
// « Education & Experience » (components/common/Education2.jsx, laissée intacte
// pour les 11 autres pages qui l'utilisent). Mêmes classes Reeni : en-tête de
// section, grille row g-5 / col-lg-6 col-sm-6, cartes education-experience-card
// avec halo tmponhover et apparition tmp-fade-in échelonnée.
// Retirés de cette copie : sous-titre « Education », dates, intitulés
// professionnels, textes anglais et tout le bloc « Experiences » (décision PO).

// Même police que le titre du Hero Élise (fichier identique, servi une fois).
const signatureFont = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--hh-signature",
});

// Repère stable : cible de l'entrée « Comment ça marche » du header.
export const HOW_IT_WORKS_ID = "comment-ca-marche";

export default function HeritageHowItWorks({ textes, signature }) {
  return (
    <section
      className={`education-experience tmp-section-gapTop ${styles.howItWorks} ${signatureFont.variable}`}
      id={HOW_IT_WORKS_ID}
      aria-labelledby="comment-ca-marche-titre"
    >
      <div className="container">
        <div className="section-head mb--50">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id="comment-ca-marche-titre"
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
          <p className="description section-sm tmp-scroll-trigger tmp-fade-in animation-order-3">
            {textes.description}
          </p>
        </div>

        <ol className={`row g-5 ${styles.steps}`}>
          {textes.etapes.map((step, index) => (
            <li className="col-lg-6 col-sm-6" key={step.titre}>
              <div
                className={`education-experience-card tmponhover tmp-scroll-trigger tmp-fade-in animation-order-${index + 1}`}
              >
                <span className={`edu-sub-title ${styles.number}`} aria-hidden="true">
                  0{index + 1}
                </span>
                <h3 className={`edu-title ${styles.stepTitle}`}>{step.titre}</h3>
                <p className="edu-para">{step.texte}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className={`tmp-scroll-trigger tmp-fade-in animation-order-5 ${styles.signature}`}>
          {/* Sur écran étroit, la coupure se fait entre les deux phrases. */}
          <span className={styles.signaturePart}>{signature[0]}</span>{" "}
          <span className={styles.signaturePart}>{signature[1]}</span>
        </p>
      </div>
    </section>
  );
}
