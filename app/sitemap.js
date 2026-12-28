import { CHEMINS, LANGUES } from "@/lib/langues";
import { SITE_ORIGIN, VERSIONS } from "@/lib/heritage-metadata";

// Les pages d'information sont des versions de travail non indexées : elles
// rejoindront ce plan une fois leurs textes définitifs.
const absolue = (chemin) => new URL(chemin, SITE_ORIGIN).href;

export default function sitemap() {
  const languages = Object.fromEntries(
    Object.entries(VERSIONS).map(([code, chemin]) => [code, absolue(chemin)])
  );
  return LANGUES.map((langue) => ({
    url: absolue(CHEMINS[langue]),
    alternates: { languages },
  }));
}
