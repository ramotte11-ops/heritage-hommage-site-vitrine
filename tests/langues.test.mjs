import test from "node:test";
import assert from "node:assert/strict";
import privateAccess from "../netlify/edge-functions/private-access.js";
import { createSessionCookie } from "../netlify/lib/private-session.js";
import { FILMS } from "../data/heritage-films.js";
import { LEGAL_DOCUMENTS } from "../data/heritage-legal.js";
import { LEGAL_SLUGS } from "../data/heritage-legal-slugs.js";
import { getTextes } from "../data/heritage-textes/index.js";
import {
  CONTACT_EMAIL,
  builderCreateUrl,
  builderOwnerUrl,
} from "../components/heritage/heritage-links.js";
import { VERSIONS, metadataAccueil } from "../lib/heritage-metadata.js";
import { redirectionDeLangue } from "../lib/language-routing.js";
import { CHEMINS, LANGUES, langueDuNavigateur, lienDeChoix } from "../lib/langues.js";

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
    // « Contact » s'écrit de la même façon en anglais.
    const permis = langue === "en" ? ["contact.intitule", "pied.contact"] : [];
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

test("search metadata is canonical and reciprocal for each language", () => {
  assert.deepEqual(VERSIONS, { fr: "/", en: "/en", es: "/es", "x-default": "/" });
  const titres = new Set();
  for (const langue of LANGUES) {
    const m = metadataAccueil(langue);
    assert.equal(m.alternates.canonical, CHEMINS[langue]);
    assert.deepEqual(m.alternates.languages, VERSIONS);
    assert.equal(m.openGraph.url, CHEMINS[langue]);
    assert.ok(m.description.length <= 170, `${langue} ${m.description.length}`);
    titres.add(m.title);
  }
  assert.equal(titres.size, LANGUES.length);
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

test("films stay hidden until they are ready, English and Spanish included", () => {
  assert.deepEqual(Object.keys(FILMS), LANGUES);
  for (const langue of LANGUES) assert.equal(FILMS[langue], null, langue);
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
    for (const chemin of ["/en", "/es", "/?langue=en", "/sitemap.xml", "/robots.txt"]) {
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
