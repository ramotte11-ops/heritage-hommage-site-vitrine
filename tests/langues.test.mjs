import test from "node:test";
import assert from "node:assert/strict";
import privateAccess from "../netlify/edge-functions/private-access.js";
import { createSessionCookie } from "../netlify/lib/private-session.js";
import { readFileSync, readdirSync } from "node:fs";
import { FILMS, PIANO, lireSource } from "../data/heritage-films.js";
import { LEGAL_DOCUMENTS } from "../data/heritage-legal.js";
import { LEGAL_SLUGS } from "../data/heritage-legal-slugs.js";
import { getTextes } from "../data/heritage-textes/index.js";
import {
  CONTACT_EMAIL,
  builderCreateUrl,
  builderOwnerUrl,
} from "../components/heritage/heritage-links.js";
import { VERSIONS, VERSIONS_UNIVERS, metadataAccueil, metadataUnivers } from "../lib/heritage-metadata.js";
import { redirectionDeLangue } from "../lib/language-routing.js";
import {
  CHEMINS,
  CHEMINS_UNIVERS,
  LANGUES,
  langueDuNavigateur,
  lienDeChoix,
} from "../lib/langues.js";

const origin = "https://herelys.com";
const aller = (chemin, { langues, cookie, method = "GET" } = {}) =>
  redirectionDeLangue({
    url: new URL(chemin, origin),
    method,
    cookie,
    acceptLanguage: langues,
  });

// Aplatit un dictionnaire : { "faq.questions.0.reponse.1": "…" }.
function feuilles(valeur, chemin = "", resultat = {}) {
  if (typeof valeur === "object" && valeur !== null) {
    for (const [cle, v] of Object.entries(valeur)) {
      feuilles(v, chemin ? `${chemin}.${cle}` : cle, resultat);
    }
  } else resultat[chemin] = valeur;
  return resultat;
}

test("each language has exactly the same texts, none missing or empty", () => {
  const reference = Object.keys(feuilles(getTextes("fr"))).sort();
  assert.ok(reference.length > 100);
  for (const langue of LANGUES) {
    const textes = feuilles(getTextes(langue));
    assert.deepEqual(Object.keys(textes).sort(), reference, langue);
    for (const [cle, texte] of Object.entries(textes)) {
      assert.equal(typeof texte, "string", `${langue} ${cle}`);
      assert.ok(texte.trim().length > 0, `${langue} ${cle}`);
    }
  }
});

test("no French sentence is left untranslated in English or Spanish", () => {
  const fr = feuilles(getTextes("fr"));
  for (const langue of ["en", "es"]) {
    const identiques = Object.entries(feuilles(getTextes(langue)))
      .filter(([cle, texte]) => texte === fr[cle])
      .map(([cle]) => cle);
    // « Contact » et « Essence » s'écrivent de la même façon en anglais.
    const permis =
      langue === "en" ? ["univers.noms.universel", "contact.intitule", "pied.contact"] : [];
    assert.deepEqual(identiques, permis, langue);
  }
});

test("commercial facts are the same in the three languages", () => {
  for (const langue of LANGUES) {
    const t = getTextes(langue);
    assert.match(t.engagement.note, /\b15\b.*\b45\b/, langue);
    assert.match(t.engagement.etapes[2].texte, /\b45\b/, langue);
    assert.match(t.faq.questions[2].reponse[0], /\b45\b.*\b15\b/, langue);
    assert.match(t.faq.questions[4].reponse[0], /\b45\b.*(dix ans|ten years|diez años)/, langue);
  }
});

test("former commercial terms never come back: 10 days, five years, Premium renewal", () => {
  const perimes =
    /\b(10|dix|ten|diez)\s+(jours|days|días)|\b(5|cinq|five|cinco)\s+(ans|years|años)|renouvel|renew|renov|prórrog/iu;
  for (const langue of LANGUES) {
    for (const [cle, texte] of Object.entries(feuilles(getTextes(langue)))) {
      assert.doesNotMatch(texte, perimes, `${langue} ${cle}`);
    }
  }
});

test("fonts come from the site, with their licences, never from Google", () => {
  const dossier = new URL("../components/heritage/", import.meta.url);
  for (const f of readdirSync(dossier).filter((f) => /\.jsx?$/.test(f))) {
    const code = readFileSync(new URL(f, dossier), "utf8").replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(code, /next\/font\/google|fonts\.(googleapis|gstatic)/, f);
  }
  const polices = readdirSync(new URL("polices/", dossier)).filter((f) => f.endsWith(".woff2"));
  assert.equal(polices.length, 10);
  const familles = polices.map((f) => f.replace(/(-\d+)?(-italique)?\.woff2$/, ""));
  for (const famille of new Set(familles)) {
    const licence = new URL(`polices/licences/${famille}-OFL.txt`, dossier);
    assert.match(readFileSync(licence, "utf8"), /SIL Open Font License, Version 1\.1/);
  }
});

test("the paid tribute has one name, the one used by the Builder", () => {
  const nom = { fr: "Hommage Premium", en: "Premium tribute", es: "Homenaje Premium" };
  const ancien =
    /(offre|hommage|oferta|homenaje) compl[eè]t|(complete|full) (offer|tribute)|\bpremium\b/;
  for (const langue of LANGUES) {
    const t = getTextes(langue);
    for (const texte of [t.avis.note, ...[2, 3, 4].map((i) => t.faq.questions[i].reponse[0])]) {
      assert.ok(texte.includes(nom[langue]), `${langue} ${texte}`);
    }
    for (const [cle, texte] of Object.entries(feuilles(t))) {
      assert.doesNotMatch(texte, ancien, `${langue} ${cle}`);
    }
  }
});

test("Spanish addresses the family with usted, never tú", () => {
  const pronom = /(^|[^\p{L}])(tú|tu|tus|ti|te|contigo|puedes|quieres|tienes)(?![\p{L}])/iu;
  // Impératif familier en tête de texte (« Crea… » au lieu de « Cree… »).
  const imperatif = /^(crea|empieza|añade|elige|cuenta|publica|comparte|descubre|informa)(?![\p{L}])/iu;
  for (const [cle, texte] of Object.entries(feuilles(getTextes("es")))) {
    assert.doesNotMatch(texte, pronom, cle);
    assert.doesNotMatch(texte, imperatif, cle);
  }
});

test("the browser language follows its declared preferences, French otherwise", () => {
  for (const [entete, attendu] of [
    ["fr-CA,fr;q=0.9,en;q=0.8", "fr"],
    ["en-GB,en;q=0.9", "en"],
    ["es-419,es;q=0.9,en;q=0.8", "es"],
    ["de-DE,de;q=0.9,en;q=0.5,es;q=0.7", "es"],
    ["EN", "en"],
    ["en;q=0,fr;q=0.1", "fr"],
    ["en;q=0", "fr"],
    ["de,it", "fr"],
    ["est,eng", "fr"],
    ["*", "fr"],
    ["en;q=abc", "fr"],
    ["", "fr"],
    [null, "fr"],
    [undefined, "fr"],
  ]) {
    assert.equal(langueDuNavigateur(entete), attendu, String(entete));
  }
});

test("a first visit to the root opens the visitor's language, without a cookie", () => {
  assert.equal(aller("/", { langues: "fr" }), null);
  assert.equal(aller("/", { langues: "de" }), null);
  const en = aller("/?utm_source=x", { langues: "en-US" });
  assert.equal(en.url.href, "https://herelys.com/en?utm_source=x");
  assert.equal(en.memoriser, null);
});

test("an explicit choice is remembered and beats the browser language", () => {
  for (const langue of LANGUES) {
    const choix = aller(lienDeChoix(langue), { langues: "en", cookie: "es" });
    assert.equal(choix.memoriser, langue);
    assert.equal(choix.url.href, new URL(CHEMINS[langue], origin).href);
  }
  assert.equal(aller("/", { langues: "en", cookie: "fr" }), null);
  assert.equal(aller("/", { langues: "fr", cookie: "es" }).url.pathname, "/es");
});

test("changing language in the gallery stays in the gallery", () => {
  for (const langue of LANGUES) {
    const choix = aller(lienDeChoix(langue, "univers"), { langues: "en", cookie: "es" });
    assert.equal(choix.memoriser, langue);
    assert.equal(choix.url.href, new URL(CHEMINS_UNIVERS[langue], origin).href);
    assert.equal(aller(CHEMINS_UNIVERS[langue], { langues: "es", cookie: "en" }), null);
  }
  for (const page of ["xx", "__proto__", "constructor", "//evil.example", ""]) {
    const choix = aller(`/?langue=en&page=${encodeURIComponent(page)}`, { langues: "fr" });
    assert.equal(choix.url.pathname, "/en", page);
    assert.equal(choix.url.origin, origin);
  }
});

test("unknown languages are ignored and never redirect outside the site", () => {
  for (const valeur of ["xx", "EN", "//evil.example", "https://evil.example", ""]) {
    const decision = aller(`/?langue=${encodeURIComponent(valeur)}`, { langues: "en" });
    assert.equal(decision.url.origin, origin);
    assert.equal(decision.url.pathname, "/en");
    assert.equal(decision.memoriser, null);
    assert.equal(aller("/", { langues: "fr", cookie: valeur }), null);
  }
});

test("every other address is served as is, so shared links keep their language", () => {
  for (const chemin of ["/en", "/es", "/informations/confidentialite", "/hommage/abc", "/en?langue=fr"]) {
    assert.equal(aller(chemin, { langues: "es", cookie: "es" }), null, chemin);
  }
  assert.equal(aller("/", { langues: "en", method: "POST" }), null);
});

test("search metadata is canonical and reciprocal for each page and language", () => {
  assert.deepEqual(VERSIONS, { fr: "/", en: "/en", es: "/es", "x-default": "/" });
  assert.deepEqual(VERSIONS_UNIVERS, {
    fr: "/univers",
    en: "/en/universes",
    es: "/es/universos",
    "x-default": "/univers",
  });
  const titres = new Set();
  for (const [metadata, chemins, versions] of [
    [metadataAccueil, CHEMINS, VERSIONS],
    [metadataUnivers, CHEMINS_UNIVERS, VERSIONS_UNIVERS],
  ]) {
    for (const langue of LANGUES) {
      const m = metadata(langue);
      assert.equal(m.alternates.canonical, chemins[langue]);
      assert.deepEqual(m.alternates.languages, versions);
      assert.equal(m.openGraph.url, chemins[langue]);
      assert.ok(m.description.length <= 170, `${langue} ${m.description.length}`);
      titres.add(m.title);
    }
  }
  assert.equal(titres.size, 2 * LANGUES.length);
});

test("Builder links carry the language, and contact uses the official address", () => {
  assert.equal(builderCreateUrl("es"), "https://app.herelys.com/creer?langue=es");
  assert.equal(builderOwnerUrl("fr"), "https://app.herelys.com/owner");
  assert.equal(builderOwnerUrl("en"), "https://app.herelys.com/login?next=/owner&langue=en");
  assert.equal(CONTACT_EMAIL, "contact@herelys.com");
});

test("legal links match the documents, with the same French labels", () => {
  assert.deepEqual(LEGAL_SLUGS, LEGAL_DOCUMENTS.map((doc) => doc.slug));
  for (const doc of LEGAL_DOCUMENTS) {
    assert.equal(getTextes("fr").pied.legal[doc.slug], doc.label);
  }
});

test("the film credits are ready in every language, and nothing is loaded before the click", () => {
  assert.match(PIANO.credit, /Salamander Grand Piano, Alexander Holm/);
  assert.equal(PIANO.licence, "CC BY 3.0");
  for (const langue of LANGUES) {
    const { film, univers } = getTextes(langue);
    assert.match(film.creditImages, /\b(IA|AI)\b/, langue);
    assert.match(univers.fiction, /\b(IA|AI)\b/, langue);
  }
  const code = (nom) =>
    readFileSync(new URL(`../components/heritage/${nom}.jsx`, import.meta.url), "utf8");
  assert.match(code("HeritageLecteur"), /await import\("hls\.js"\)/);
  assert.doesNotMatch(code("HeritageLecteur") + code("HeritageFilm"), /from "hls\.js"|<iframe|preconnect/);
});

test("films stay hidden until their address is configured", () => {
  assert.deepEqual(Object.keys(FILMS), LANGUES);
  for (const langue of LANGUES) {
    const adresse = process.env[`HERITAGE_FILM_${langue.toUpperCase()}`];
    if (!adresse) assert.equal(FILMS[langue], null, langue);
  }
});

test("only a Mux identifier or an MP4 file is accepted as a film", () => {
  assert.deepEqual(lireSource(" mux:AbCdEf0123456789 "), {
    type: "flux",
    src: "https://stream.mux.com/AbCdEf0123456789.m3u8",
  });
  for (const src of ["/film-prive/heritage-film-fr.mp4", "https://films.example/fr.mp4"]) {
    assert.deepEqual(lireSource(src), { type: "fichier", src });
  }
  for (const refus of [
    undefined,
    "",
    "mux:",
    "mux:../../x",
    "http://films.example/fr.mp4",
    "//evil.example/fr.mp4",
    "javascript:alert(1)//.mp4",
    "https://films.example/page",
  ]) {
    assert.equal(lireSource(refus), null, String(refus));
  }
});

test("the private gate also covers the language pages, and lets the choice through once invited", async () => {
  const secret = "test-only-secret";
  const avant = process.env.HERITAGE_PRIVATE_PASSWORD;
  process.env.HERITAGE_PRIVATE_PASSWORD = secret;
  try {
    let transmis = 0;
    const context = {
      next: async () => {
        transmis += 1;
        return new Response(null, {
          status: 307,
          headers: { Location: "/en", "Set-Cookie": "heritage_langue=en; Path=/" },
        });
      },
    };
    for (const chemin of ["/en", "/es", "/univers", "/en/universes", "/?langue=en", "/sitemap.xml", "/robots.txt"]) {
      const reponse = await privateAccess(
        new Request(origin + chemin, { headers: { accept: "text/html" } }),
        context
      );
      assert.equal(reponse.status, 401, chemin);
      assert.match(reponse.headers.get("X-Robots-Tag"), /noindex/);
    }
    assert.equal(transmis, 0);

    const session = (await createSessionCookie(secret, origin)).split(";")[0];
    const reponse = await privateAccess(
      new Request(`${origin}/?langue=en`, { headers: { cookie: session } }),
      context
    );
    assert.equal(transmis, 1);
    assert.equal(reponse.status, 307);
    assert.equal(reponse.headers.get("Location"), "/en");
    assert.match(reponse.headers.get("Set-Cookie"), /^heritage_langue=en/);
    assert.match(reponse.headers.get("X-Robots-Tag"), /noindex/);
  } finally {
    if (avant === undefined) delete process.env.HERITAGE_PRIVATE_PASSWORD;
    else process.env.HERITAGE_PRIVATE_PASSWORD = avant;
  }
});
