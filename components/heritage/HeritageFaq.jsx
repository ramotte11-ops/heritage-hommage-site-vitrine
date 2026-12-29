"use client";
import { useId, useState } from "react";
import styles from "./HeritageFaq.module.scss";

// Section « Vos questions, nos réponses » — remplace sur /index-09 la section
// Reeni « Blog and news » (components/common/Blogs.jsx, laissé intact pour les
// autres pages). Les styles FAQ de Reeni étant commentés dans le template, la
// FAQ reprend les cartes HERITAGE déjà présentes sur la page :
// education-experience-card (noir ardoise, rayon 20) + tmponhover (halo
// champagne qui suit la souris, géré par LayoutWrapper), en-tête Reeni,
// apparition tmp-fade-in, champagne via --color-primary redéfinie localement.
//
// Accordéon : cinq cartes fermées par défaut, une seule ouverte à la fois.
// Chaque question est un vrai <button> (clavier, aria-expanded) ; les réponses
// sont présentes dans le HTML dès le rendu serveur (aucun chargement au clic).

// Données structurées FAQPage (mêmes textes que la page) pour les moteurs de
// recherche.
function faqJsonLd(langue, questions) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: langue,
    mainEntity: questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.reponse.join(" ") },
    })),
  };
}

export default function HeritageFaq({ langue, textes }) {
  const [open, setOpen] = useState(null);
  const uid = useId();

  return (
    <section
      className={`tmp-section-gap ${styles.faq}`}
      id="faq"
      aria-labelledby={`${uid}-titre`}
    >
      <div className="container">
        <div className="section-head mb--50">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id={`${uid}-titre`}
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
        </div>

        <div className={styles.list}>
          {textes.questions.map((item, index) => {
            const isOpen = open === index;
            const buttonId = `${uid}-q${index}`;
            const panelId = `${uid}-r${index}`;
            return (
              <div
                key={item.question}
                className={`education-experience-card tmponhover tmp-scroll-trigger tmp-fade-in animation-order-${index + 3} ${styles.item} ${isOpen ? styles.isOpen : ""}`}
              >
                <h3 className={styles.heading}>
                  <button
                    type="button"
                    id={buttonId}
                    className={styles.trigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : index)}
                  >
                    <span className={`edu-sub-title ${styles.number}`} aria-hidden="true">
                      0{index + 1}
                    </span>
                    <span className={`edu-title ${styles.question}`}>{item.question}</span>
                    <span className={styles.icon} aria-hidden="true">
                      <i className="fa-regular fa-plus" />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={styles.panel}
                >
                  <div className={styles.panelInner}>
                    {item.reponse.map((paragraph) => (
                      <p key={paragraph} className={`edu-para ${styles.answer}`}>
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <script
        type="application/ld+json"
        // Contenu statique de data/heritage-textes (aucune donnée utilisateur).
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(langue, textes.questions)) }}
      />
    </section>
  );
}
