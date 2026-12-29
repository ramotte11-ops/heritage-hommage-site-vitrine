import Image from "next/image";
import { UNIVERS, apercu } from "@/data/heritage-univers";
import { CHEMINS_UNIVERS } from "@/lib/langues";
import { policesHeritage } from "./polices";
import styles from "./HeritageUnivers.module.scss";

// Section « À chaque vie, ses traditions. » : les six HERO Intemporel accrochés
// comme des tableaux, à égalité. Les images sont entières, jamais recadrées, et
// chargées seulement à l'approche de l'écran.
const SIZES = "(min-width: 1200px) 372px, (min-width: 768px) 46vw, 90vw";

export default function HeritageUnivers({ langue, textes, collection }) {
  const galerie = CHEMINS_UNIVERS[langue];
  return (
    <section
      className={`tmp-section-gapTop ${styles.univers} ${policesHeritage}`}
      id="univers"
      aria-labelledby="univers-titre"
    >
      <div className="container">
        <div className="section-head mb--60">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id="univers-titre"
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
          <p className="description section-sm tmp-scroll-trigger tmp-fade-in animation-order-3">
            {textes.description}
          </p>
        </div>

        <ul className={styles.mur}>
          {UNIVERS.map((id) => (
            <li key={id}>
              <a href={`${galerie}#${id}`} className={styles.tableau}>
                <span className={styles.cadre}>
                  <Image
                    {...apercu({
                      univers: id,
                      collection: "intemporel",
                      langue,
                      rubrique: "hero",
                      appareil: "ordinateur",
                    })}
                    alt=""
                    sizes={SIZES}
                  />
                </span>
                <span className={styles.cartel}>
                  <span className={styles.nom}>{textes.noms[id]}</span>
                  <span className={styles.collection}>{collection}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div className={styles.suite}>
          <a className="tmp-btn hover-icon-reverse radius-round" href={galerie}>
            <span className="icon-reverse-wrapper">
              <span className="btn-text">{textes.explorer}</span>
              <span className="btn-icon">
                <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
              </span>
              <span className="btn-icon">
                <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
              </span>
            </span>
          </a>
          <p className={styles.fiction}>{textes.fiction}</p>
        </div>
      </div>
    </section>
  );
}
