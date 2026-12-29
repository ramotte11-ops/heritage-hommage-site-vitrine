import { DIMENSIONS } from "./heritage-univers-dimensions.js";

// Univers artistiques HERITAGE — aperçus fixes de la section « À chaque vie, ses
// traditions. » et de la galerie.
//
// Les images sont des captures du véritable moteur de rendu du Builder, avec des
// personnes, des dates et des messages entièrement fictifs. Aucun hommage n'est
// créé ni publié : la vitrine n'affiche que des fichiers.
//
// Les identifiants sont ceux du Builder (config/artistic-catalogue.ts). Seul le
// nom commercial change : « universel » s'appelle « Essence » dans la vitrine.
// Ordre d'affichage choisi par la PO, dans la section d'accueil et la galerie.
export const UNIVERS = ["universel", "chretien", "musulman", "juif", "indien", "africain"];

// Noms propres des deux collections : jamais traduits, comme dans le Builder.
export const COLLECTIONS = { intemporel: "Intemporel", epure: "Épure" };

// Rubriques présentées, dans l'ordre de l'hommage.
export const RUBRIQUES = ["hero", "recit", "traditions", "galerie", "gestes", "contributions"];

const LARGEURS = { ordinateur: 1800, mobile: 780 };

/** Image d'une rubrique : { src, width, height }, aux proportions du rendu. */
export function apercu({ univers, collection, langue, rubrique, appareil }) {
  const identite = `${univers}-${collection}`;
  const hauteurs = DIMENSIONS[identite][langue][rubrique];
  return {
    src: `/assets/images/heritage/univers/${identite}/${langue}/${rubrique}-${appareil}.webp`,
    width: LARGEURS[appareil],
    height: hauteurs[appareil === "ordinateur" ? 0 : 1],
  };
}
