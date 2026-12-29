// Adresses de raccordement HERITAGE — source unique pour la landing.
//
// Domaine applicatif définitif validé pour le raccordement HERELYS-02.
// Les chemins d'entrée et la possibilité de configuration restent identiques.
export const BUILDER_ORIGIN = (
  process.env.NEXT_PUBLIC_HERITAGE_BUILDER_ORIGIN || "https://app.herelys.com"
).replace(/\/+$/, "");

// Parcours réellement publiés par le Builder (vérifiés le 14/11/2026) :
// - /creer : Builder unique, sans compte (brouillon local) ;
// - /login : connexion, puis /owner (« retrouver mes hommages »).
export const BUILDER_CREATE_URL = `${BUILDER_ORIGIN}/creer`;
export const BUILDER_LOGIN_URL = `${BUILDER_ORIGIN}/login`;
export const BUILDER_OWNER_URL = `${BUILDER_ORIGIN}/owner`;

// Continuité de la langue avec le Builder, par son paramètre `?langue=`.
// - Création : /creer ne lit pas encore ce paramètre (mission 16-E) ; d'ici là
//   il est sans effet et la famille choisit sa langue au premier écran.
// - Espace famille : /owner renvoie un visiteur non connecté vers un /login
//   français. On passe donc par /login, qui comprend la langue et mène à /owner
//   dès que la famille est connectée.
export function builderCreateUrl(langue) {
  return `${BUILDER_CREATE_URL}?langue=${langue}`;
}
export function builderOwnerUrl(langue) {
  return langue === "fr"
    ? BUILDER_OWNER_URL
    : `${BUILDER_LOGIN_URL}?next=/owner&langue=${langue}`;
}

// Adresse officielle HERITAGE (décision PO, mission 16-C).
export const CONTACT_EMAIL = "contact@herelys.com";
