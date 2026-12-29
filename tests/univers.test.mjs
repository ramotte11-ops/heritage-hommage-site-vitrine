import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { COLLECTIONS, RUBRIQUES, UNIVERS, apercu } from "../data/heritage-univers.js";
import { getTextes } from "../data/heritage-textes/index.js";
import { LANGUES } from "../lib/langues.js";

const racine = new URL("../", import.meta.url);
const fichier = (src) => new URL(`public${src}`, racine);

test("the gallery shows six universes in two collections, Essence first", () => {
  assert.deepEqual(UNIVERS, ["universel", "chretien", "musulman", "juif", "indien", "africain"]);
  assert.deepEqual(COLLECTIONS, { intemporel: "Intemporel", epure: "Épure" });
  assert.equal(getTextes("fr").univers.noms.universel, "Essence");
  for (const langue of LANGUES) {
    const { univers, galerie } = getTextes(langue);
    assert.deepEqual(Object.keys(univers.noms), UNIVERS);
    assert.deepEqual(Object.keys(galerie.ambiances), UNIVERS);
    assert.deepEqual(Object.keys(univers.rubriques), RUBRIQUES);
  }
});

test("every preview exists in every language, with its true proportions", async () => {
  const attendus = new Set();
  for (const univers of UNIVERS) {
    for (const collection of Object.keys(COLLECTIONS)) {
      for (const langue of LANGUES) {
        for (const rubrique of RUBRIQUES) {
          for (const appareil of ["ordinateur", "mobile"]) {
            const { src, width, height } = apercu({
              univers,
              collection,
              langue,
              rubrique,
              appareil,
            });
            const image = await sharp(readFileSync(fichier(src))).metadata();
            assert.deepEqual([image.width, image.height], [width, height], src);
            attendus.add(src.split("/univers/")[1]);
          }
        }
      }
    }
  }
  assert.equal(attendus.size, 432);
  const dossier = fichier("/assets/images/heritage/univers/");
  const presents = readdirSync(dossier, { recursive: true }).filter((f) => f.endsWith(".webp"));
  assert.deepEqual(presents.map((f) => f.replaceAll("\\", "/")).sort(), [...attendus].sort());
});

test("notice compositions share the same framing in the three languages", async () => {
  for (const variante of ["light", "dark", "light-mobile", "dark-mobile"]) {
    const base = `/assets/images/heritage/avis-deces-${variante}`;
    const tailles = await Promise.all(
      [`${base}.png`, `${base}-en.webp`, `${base}-es.webp`].map(async (src) => {
        const { width, height } = await sharp(readFileSync(fichier(src))).metadata();
        return `${width}x${height}`;
      })
    );
    assert.equal(new Set(tailles).size, 1, `${variante} ${tailles}`);
  }
});

test("the gallery is static: no form, no network call, no Supabase", () => {
  for (const nom of ["HeritageGalerie", "HeritageVisite", "HeritageUnivers"]) {
    const code = readFileSync(new URL(`components/heritage/${nom}.jsx`, racine), "utf8");
    assert.doesNotMatch(code, /<form|fetch\(|supabase|XMLHttpRequest|sendBeacon/i, nom);
  }
});

test("no HERITAGE film is ever tracked in this public repository", () => {
  const suivis = execFileSync("git", ["ls-files"], { cwd: racine, encoding: "utf8" }).split("\n");
  // Seules vidéos connues : les démos du template d'origine.
  const demos = ["images/video/fitness.mp4", "images/video/model.mp4", "images/work/01.mp4"];
  assert.deepEqual(
    suivis.filter((f) => /\.(mp4|mov|webm|m4v)$/i.test(f)),
    demos.map((f) => `public/assets/${f}`)
  );
});
