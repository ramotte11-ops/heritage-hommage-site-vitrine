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
