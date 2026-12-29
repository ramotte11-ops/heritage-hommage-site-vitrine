import fr from "./fr.js";
import en from "./en.js";
import es from "./es.js";

// Textes de la vitrine, un fichier par langue, même structure partout.
// tests/langues.test.mjs refuse tout texte manquant, vide ou en trop.
// Vocabulaire EN / ES repris du Builder (lib/i18n/dictionaries) : tribute /
// homenaje, death notice / aviso de defunción, loved ones / seres queridos.
// EN : anglais américain. ES : « usted ».
const TEXTES = { fr, en, es };

export function getTextes(langue) {
  return TEXTES[langue] ?? fr;
}
