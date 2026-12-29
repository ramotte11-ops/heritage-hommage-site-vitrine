"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./HeritageFilm.module.scss";

// Lecteur du film, monté au clic. Aucun module de l'hébergeur : ni traceur, ni
// cookie, ni logo étranger. Le flux HLS est lu par le navigateur lui-même chez
// Apple, et par hls.js ailleurs (la version du Builder), téléchargé ici seulement.
const DELAI_MS = 25_000; // sans image au bout de ce délai, on le dit au visiteur

const lectureNative = () => "ManagedMediaSource" in window || !("MediaSource" in window);

async function brancherHls(video, src, depart, echouer) {
  const { default: Hls } = await import("hls.js");
  if (!Hls.isSupported()) throw new Error("HLS non pris en charge");
  const hls = new Hls({
    startPosition: depart || -1,
    capLevelToPlayerSize: true, // jamais plus de définition que l'écran n'en montre
    // Peu d'avance : un visiteur qui part ne fait pas livrer tout le film.
    maxBufferLength: 20,
    maxMaxBufferLength: 20,
    backBufferLength: 30,
    abrEwmaDefaultEstimate: 3_000_000, // première image déjà nette
  });
  let reprises = 0;
  hls.on(Hls.Events.ERROR, (_, { fatal, type }) => {
    if (!fatal) return;
    if (type === Hls.ErrorTypes.MEDIA_ERROR && reprises++ === 0) hls.recoverMediaError();
    else echouer();
  });
  hls.loadSource(src);
  hls.attachMedia(video);
  return hls;
}

/** `depart` : seconde de reprise après une erreur. `surErreur(seconde)`. */
export default function HeritageLecteur({ film, titre, chargement, depart, surErreur }) {
  const ref = useRef(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    const video = ref.current;
    let hls = null;
    let fini = false;
    const echouer = () => {
      if (fini) return;
      fini = true;
      surErreur(video.currentTime || depart);
    };
    const minuterie = setTimeout(echouer, DELAI_MS);
    const demarre = () => {
      clearTimeout(minuterie);
      setPret(true);
    };
    // Lecture automatique refusée par le navigateur : ses commandes restent là.
    const lire = () => video.play().catch((e) => e.name === "NotAllowedError" && demarre());

    video.addEventListener("loadeddata", demarre);
    video.addEventListener("error", echouer);
    video.focus({ preventScroll: true });
    if (film.type === "fichier" || lectureNative()) {
      if (depart) {
        const reprendre = () => (video.currentTime = depart);
        video.addEventListener("loadedmetadata", reprendre, { once: true });
      }
      video.src = film.src;
      lire(); // dans le geste du visiteur : Safari l'exige pour le son
    } else {
      brancherHls(video, film.src, depart, echouer).then((instance) => {
        hls = instance;
        if (fini) hls.destroy();
        else lire();
      }, echouer);
    }
    return () => {
      fini = true;
      clearTimeout(minuterie);
      video.removeEventListener("loadeddata", demarre);
      video.removeEventListener("error", echouer);
      hls?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [film, depart, surErreur]);

  return (
    <>
      <video
        ref={ref}
        className={styles.media}
        poster={film.affiche}
        aria-label={titre}
        controls
        playsInline
      />
      <p className={pret ? styles.invisible : styles.attente} role="status">
        {pret ? "" : chargement}
      </p>
    </>
  );
}
