// Langues de la vitrine HERITAGE — source unique.
//
// Une adresse par langue, sur le même domaine : le français reste à la racine,
// l'anglais et l'espagnol ont leur préfixe. Mêmes codes que le Builder
// (config/languages.ts), qui comprend aussi le paramètre `?langue=`.

export const LANGUES = ["fr", "en", "es"];
export const LANGUE_PAR_DEFAUT = "fr";

export const CHEMINS = { fr: "/", en: "/en", es: "/es" };

// Nom de chaque langue dans sa propre langue : jamais traduit.
export const NOMS_DES_LANGUES = { fr: "Français", en: "English", es: "Español" };

export function estLangue(valeur) {
  return LANGUES.includes(valeur);
}

/** Adresse d'une section de la page d'accueil, dans la langue demandée. */
export function ancre(langue, id) {
  return `${CHEMINS[langue]}#${id}`;
}

/**
 * Adresse qui enregistre le choix du visiteur puis ouvre la bonne page
 * (voir lib/language-routing.js). Un simple lien : fonctionne sans JavaScript.
 */
export function lienDeChoix(langue) {
  return `/?langue=${langue}`;
}

/**
 * Langue préférée d'après l'en-tête Accept-Language du navigateur : la mieux
 * classée parmi les trois langues de la vitrine, sinon le français.
 */
export function langueDuNavigateur(acceptLanguage) {
  let meilleure = LANGUE_PAR_DEFAUT;
  let poids = 0;
  for (const entree of (acceptLanguage ?? "").split(",")) {
    const [etiquette, ...parametres] = entree.trim().split(";");
    const langue = etiquette.trim().toLowerCase().split("-")[0];
    if (!estLangue(langue)) continue;
    const q = parametres.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const valeur = q === undefined ? 1 : Number.parseFloat(q.slice(2));
    if (valeur > poids) {
      meilleure = langue;
      poids = valeur;
    }
  }
  return meilleure;
}
