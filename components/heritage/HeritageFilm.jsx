"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { policesHeritage } from "./polices";
import styles from "./HeritageFilm.module.scss";

// Section du film de découverte. Rien n'est téléchargé avant le clic : la page
// reste légère, et aucun service extérieur n'est contacté sans action du
// visiteur. Films par langue : data/heritage-films.js.
const FILM_ID = "film";

function Lecteur({ film, titre }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  if (film.type === "mux") {
    const params = new URLSearchParams({ autoplay: "true", "video-title": titre });
    return (
      <iframe
        ref={ref}
        className={styles.media}
        src={`https://player.mux.com/${encodeURIComponent(film.id)}?${params}`}
        title={titre}
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <video
      ref={ref}
      className={styles.media}
      src={film.src}
      poster={film.affiche}
      aria-label={titre}
      controls
      autoPlay
      playsInline
    />
  );
}

export default function HeritageFilm({ film, textes }) {
  const [lecture, setLecture] = useState(false);
  return (
    <section
      className={`tmp-section-gapTop ${styles.film} ${policesHeritage}`}
      id={FILM_ID}
      aria-labelledby="film-titre"
    >
      <div className="container">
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
          {lecture ? (
            <Lecteur film={film} titre={textes.lire} />
          ) : (
            <button
              type="button"
              className={styles.lire}
              onClick={() => setLecture(true)}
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
      </div>
    </section>
  );
}
