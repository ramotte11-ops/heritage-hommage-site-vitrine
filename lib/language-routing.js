import { LANGUE_PAR_DEFAUT, PAGES, estLangue, langueDuNavigateur } from "./langues.js";

// Le cookie ne contient que le code de la langue choisie : ni identifiant, ni
// mesure d'audience. Il n'est posé que lorsque le visiteur choisit une langue.
export const COOKIE_LANGUE = "heritage_langue";
export const DUREE_COOKIE = 365 * 24 * 60 * 60;

/**
 * Décide, pour la seule adresse racine « / », s'il faut changer de page :
 *  1. `/?langue=en` : choix explicite, mémorisé puis redirigé ;
 *  2. un choix déjà mémorisé ;
 *  3. sinon la langue du navigateur.
 *
 * Avec un choix explicite, `&page=univers` ouvre cette page plutôt que l'accueil.
 * Seules les pages de PAGES sont reconnues : jamais une adresse libre.
 *
 * Toutes les autres adresses (/en, /es, galerie, pages d'information) sont servies
 * telles quelles : un lien partagé s'ouvre toujours dans sa langue, et un
 * moteur de recherche peut lire chaque version.
 *
 * Retourne null (servir la page française) ou { url, memoriser }.
 */
export function redirectionDeLangue({ url, method, cookie, acceptLanguage }) {
  if (url.pathname !== "/" || (method !== "GET" && method !== "HEAD")) return null;

  const demandee = url.searchParams.get("langue");
  const choix = estLangue(demandee) ? demandee : null;
  const langue = choix ?? (estLangue(cookie) ? cookie : langueDuNavigateur(acceptLanguage));
  if (choix === null && langue === LANGUE_PAR_DEFAUT) return null;

  const cible = new URL(url);
  const page = choix !== null && Object.hasOwn(PAGES, url.searchParams.get("page") ?? "")
    ? url.searchParams.get("page")
    : "accueil";
  cible.pathname = PAGES[page][langue];
  cible.searchParams.delete("langue");
  cible.searchParams.delete("page");
  return { url: cible, memoriser: choix };
}
