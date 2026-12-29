"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./HeritageFilm.module.scss";

// Lecteur du film, monté au clic. Aucun module de l'hébergeur : ni traceur, ni
// cookie, ni logo étranger. Le flux HLS est lu par le navigateur lui-même chez
// Apple, et par hls.js ailleurs (la version du Builder), téléchargé ici seulement.
const DELAI_MS = 25_000; // attente (au départ ou en cours de film) avant de le dire au visiteur

const lectureNative = () => "ManagedMediaSource" in window || !("MediaSource" in window);

async function brancherHls(video, src, depart, echouer) {
  const { default: Hls } = await import("hls.js");
  if (!Hls.isSupported()) throw new Error("HLS non pris en charge");
  // Ordinateur : qualité choisie pour un film de 1080px, sa taille maximale, même
  // quand un écran bas le réduit. L'image reste aussi fine qu'avant.
  const Plafond = class extends Hls.DefaultConfig.capLevelController {
    get mediaWidth() {
      return this.auMoins(super.mediaWidth, 1080);
    }
    get mediaHeight() {
      return this.auMoins(super.mediaHeight, 607.5);
    }
    auMoins(taille, plancher) {
      const ordinateur = taille > 0 && window.matchMedia("(min-width: 992px)").matches;
      return ordinateur ? Math.max(taille, plancher * this.contentScaleFactor) : taille;
    }
  };
  const hls = new Hls({
    capLevelController: Plafond,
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
    let minuterie = setTimeout(echouer, DELAI_MS);
    // Réseau perdu en cours de film : sans cela, l'image se fige sans un mot
    // (hors ligne, hls.js réessaie sans fin et ne signale aucune erreur).
    const patiente = () => {
      clearTimeout(minuterie);
      minuterie = setTimeout(echouer, DELAI_MS);
      setPret(false);
    };
    const demarre = () => {
      clearTimeout(minuterie);
      setPret(true);
    };
    // Lecture automatique refusée par le navigateur : ses commandes restent là.
    const lire = () => video.play().catch((e) => e.name === "NotAllowedError" && demarre());

    const reprise = ["loadeddata", "canplay", "playing"];
    reprise.forEach((e) => video.addEventListener(e, demarre));
    video.addEventListener("waiting", patiente);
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
      reprise.forEach((e) => video.removeEventListener(e, demarre));
      video.removeEventListener("waiting", patiente);
      video.removeEventListener("error", echouer);
      hls?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [film, depart, surErreur]);

  // Téléphone tourné pendant le film : la page change de hauteur au-dessus de lui.
  // S'il était à l'écran, il y reste ; la lecture, elle, n'est jamais touchée.
  useEffect(() => {
    const cadre = ref.current.parentElement;
    const paysage = window.matchMedia("(orientation: landscape) and (max-height: 540px)");
    let visible = true;
    const veille = new IntersectionObserver(([e]) => (visible = e.intersectionRatio > 0.4), {
      threshold: 0.4,
    });
    const tourner = () => {
      if (visible && !document.fullscreenElement) {
        cadre.scrollIntoView({ block: paysage.matches ? "start" : "center", behavior: "instant" });
      }
    };
    veille.observe(cadre);
    paysage.addEventListener("change", tourner);
    return () => {
      veille.disconnect();
      paysage.removeEventListener("change", tourner);
    };
  }, []);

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
