import { getTextes } from "../data/heritage-textes/index.js";
import { CHEMINS, CHEMINS_UNIVERS, LANGUES, LANGUE_PAR_DEFAUT } from "./langues.js";

// Référencement de la vitrine : une adresse canonique par langue, et des liens
// réciproques entre les trois versions (hreflang). « x-default » désigne la
// racine, qui oriente le visiteur dont la langue n'est pas proposée.
export const SITE_ORIGIN = "https://herelys.com";

const LOCALES_OG = { fr: "fr_FR", en: "en_US", es: "es_ES" };
const IMAGE = "/assets/images/heritage/hero-elise-partage.jpg";

const versions = (chemins) => ({
  ...Object.fromEntries(LANGUES.map((langue) => [langue, chemins[langue]])),
  "x-default": chemins[LANGUE_PAR_DEFAUT],
});

export const VERSIONS = versions(CHEMINS);
export const VERSIONS_UNIVERS = versions(CHEMINS_UNIVERS);

function metadata(langue, { titre, description, imagePartage }, chemins, languages) {
  return {
    title: titre,
    description,
    alternates: { canonical: chemins[langue], languages },
    openGraph: {
      type: "website",
      siteName: "HERITAGE Hommage",
      title: titre,
      description,
      url: chemins[langue],
      locale: LOCALES_OG[langue],
      alternateLocale: LANGUES.filter((l) => l !== langue).map((l) => LOCALES_OG[l]),
      images: [{ url: IMAGE, width: 1200, height: 630, alt: imagePartage }],
    },
    twitter: { card: "summary_large_image", title: titre, description, images: [IMAGE] },
  };
}

export function metadataAccueil(langue) {
  return metadata(langue, getTextes(langue).seo, CHEMINS, VERSIONS);
}

export function metadataUnivers(langue) {
  const { seo, galerie } = getTextes(langue);
  const textes = { ...galerie.seo, imagePartage: seo.imagePartage };
  return metadata(langue, textes, CHEMINS_UNIVERS, VERSIONS_UNIVERS);
}
