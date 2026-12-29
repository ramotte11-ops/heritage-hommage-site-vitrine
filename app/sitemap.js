import { CHEMINS, CHEMINS_UNIVERS, LANGUES } from "@/lib/langues";
import { SITE_ORIGIN, VERSIONS, VERSIONS_UNIVERS } from "@/lib/heritage-metadata";

// Les pages d'information sont des versions de travail non indexées : elles
// rejoindront ce plan une fois leurs textes définitifs.
const absolue = (chemin) => new URL(chemin, SITE_ORIGIN).href;

function pages(chemins, versions) {
  const languages = Object.fromEntries(
    Object.entries(versions).map(([code, chemin]) => [code, absolue(chemin)])
  );
  return LANGUES.map((langue) => ({
    url: absolue(chemins[langue]),
    alternates: { languages },
  }));
}

export default function sitemap() {
  return [...pages(CHEMINS, VERSIONS), ...pages(CHEMINS_UNIVERS, VERSIONS_UNIVERS)];
}
