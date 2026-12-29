// Film de découverte HERITAGE, une version par langue (1 min 14 s).
//
// Ce dépôt est public : les films n'y sont jamais déposés. Leur adresse vient de
// l'environnement de construction du site (Netlify, ou .env.local en local) :
//
//   HERITAGE_FILM_FR=mux:<identifiant de lecture public Mux>
//   HERITAGE_FILM_EN=mux:…
//   HERITAGE_FILM_ES=mux:…
//
// Autre forme acceptée : l'adresse d'un fichier MP4, « https://… » ou « /… ».
// En local, déposer les films dans public/film-prive/ (dossier ignoré par Git) :
//   HERITAGE_FILM_FR=/film-prive/heritage-film-fr.mp4
//
// Sans adresse, la section du film reste masquée dans cette langue et les
// boutons « Découvrir HERITAGE » gardent leur message provisoire.

/** Adresse d'un film → { type: "mux", id } ou { type: "fichier", src }, sinon null. */
export function lireSource(valeur) {
  const v = (valeur ?? "").trim();
  if (/^mux:[A-Za-z0-9]{10,}$/.test(v)) return { type: "mux", id: v.slice(4) };
  if (/^(https:\/\/[^\s/]+|\/(?!\/)[^\s]*)\S*\.mp4$/.test(v)) return { type: "fichier", src: v };
  return null;
}

// Image tirée du film lui-même, sans texte : la même pour les trois langues.
const AFFICHE = "/assets/images/heritage/film-affiche.jpg";

function film(valeur) {
  const source = lireSource(valeur);
  return source && { ...source, affiche: AFFICHE };
}

export const FILMS = {
  fr: film(process.env.HERITAGE_FILM_FR),
  en: film(process.env.HERITAGE_FILM_EN),
  es: film(process.env.HERITAGE_FILM_ES),
};
