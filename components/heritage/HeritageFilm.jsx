"use client";
import { useCallback, useState } from "react";
import Image from "next/image";
import { PIANO } from "@/data/heritage-films";
import HeritageLecteur from "./HeritageLecteur";
import { policesHeritage } from "./polices";
import styles from "./HeritageFilm.module.scss";

// Section du film de découverte. Rien n'est téléchargé avant le clic : la page
// reste légère, et aucun service extérieur n'est contacté sans action du
// visiteur. Films par langue : data/heritage-films.js.
const FILM_ID = "film";

export default function HeritageFilm({ film, textes }) {
  const [etat, setEtat] = useState("affiche"); // affiche | lecture | erreur
  const [depart, setDepart] = useState(0);
  const lire = () => setEtat("lecture");
  // Après une erreur, « Réessayer » reprend là où le film s'est arrêté.
  const surErreur = useCallback((seconde) => {
    setDepart(Math.floor(seconde));
    setEtat("erreur");
  }, []);
  return (
    <section
      className={`tmp-section-gapTop ${styles.film} ${policesHeritage}`}
      id={FILM_ID}
      aria-labelledby="film-titre"
    >
      <div className={`container ${styles.contenu}`}>
        <div className="section-head mb--50">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2
            id="film-titre"
            className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2"
          >
            {textes.titre}
          </h2>
        </div>
        <div className={styles.cadre}>
          {etat === "lecture" && (
            <HeritageLecteur
              film={film}
              titre={textes.lire}
              chargement={textes.chargement}
              depart={depart}
              surErreur={surErreur}
            />
          )}
          {etat === "erreur" && (
            <div className={styles.erreur}>
              <p role="alert">{textes.erreur}</p>
              <button type="button" onClick={lire} autoFocus>
                {textes.reessayer}
              </button>
            </div>
          )}
          {etat === "affiche" && (
            <button
              type="button"
              className={styles.lire}
              onClick={lire}
              aria-describedby="film-description"
            >
              <Image
                src={film.affiche}
                alt=""
                width={1920}
                height={1080}
                sizes="(min-width: 1140px) 1080px, 94vw"
                className={styles.media}
              />
              <span className={styles.icone} aria-hidden="true" />
              <span className="visually-hidden">{textes.lire}</span>{" "}
              <span className={styles.duree}>{textes.duree}</span>
            </button>
          )}
        </div>
        <p id="film-description" className={styles.description}>
          {textes.description}
        </p>
        <p className={styles.credits}>
          {textes.creditMusique} {PIANO.credit} (
          <a href={PIANO.adresse} target="_blank" rel="noopener noreferrer license">
            {PIANO.licence}
          </a>
          ). <span>{textes.creditImages}</span>
        </p>
      </div>
    </section>
  );
}
