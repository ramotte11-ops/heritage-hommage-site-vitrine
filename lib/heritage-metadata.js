import { getTextes } from "../data/heritage-textes/index.js";
import { CHEMINS, LANGUES, LANGUE_PAR_DEFAUT } from "./langues.js";

// Référencement de la vitrine : une adresse canonique par langue, et des liens
// réciproques entre les trois versions (hreflang). « x-default » désigne la
// racine, qui oriente le visiteur dont la langue n'est pas proposée.
export const SITE_ORIGIN = "https://herelys.com";

const LOCALES_OG = { fr: "fr_FR", en: "en_US", es: "es_ES" };
const IMAGE = "/assets/images/heritage/hero-elise-partage.jpg";

export const VERSIONS = {
  ...Object.fromEntries(LANGUES.map((langue) => [langue, CHEMINS[langue]])),
  "x-default": CHEMINS[LANGUE_PAR_DEFAUT],
};

export function metadataAccueil(langue) {
  const { titre, description, imagePartage } = getTextes(langue).seo;
  return {
    title: titre,
    description,
    alternates: { canonical: CHEMINS[langue], languages: VERSIONS },
    openGraph: {
      type: "website",
      siteName: "HERITAGE Hommage",
      title: titre,
      description,
      url: CHEMINS[langue],
      locale: LOCALES_OG[langue],
      alternateLocale: LANGUES.filter((l) => l !== langue).map((l) => LOCALES_OG[l]),
      images: [{ url: IMAGE, width: 1200, height: 630, alt: imagePartage }],
    },
    twitter: { card: "summary_large_image", title: titre, description, images: [IMAGE] },
  };
}
