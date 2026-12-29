"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import { COLLECTIONS, RUBRIQUES, UNIVERS, apercu } from "@/data/heritage-univers";
import styles from "./HeritageGalerie.module.scss";

// La visite : un sélecteur de collection (Intemporel | Épure), puis une salle par
// univers — le portrait en grand, et les autres rubriques de l'hommage.
// Seule la collection choisie est dans la page, et chaque image n'est demandée
// qu'à l'approche de l'écran. Collection partageable : `?collection=epure`.
const MOBILE = "(max-width: 767.98px)";
const [HERO, ...AUTRES] = RUBRIQUES;

// Image adaptée à l'appareil : le vrai rendu ordinateur ou le vrai rendu mobile.
function Oeuvre({ langue, univers, collection, rubrique, alt, sizes, sizesMobile, immediate }) {
  const image = (appareil, tailles) =>
    getImageProps({
      ...apercu({ univers, collection, langue, rubrique, appareil }),
      alt,
      sizes: tailles,
      quality: 82,
      ...(immediate ? { loading: "eager" } : {}),
    }).props;
  const mobile = image("mobile", sizesMobile);
  return (
    <picture>
      <source
        media={MOBILE}
        srcSet={mobile.srcSet}
        sizes={sizesMobile}
        width={mobile.width}
        height={mobile.height}
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element */}
      <img {...image("ordinateur", sizes)} />
    </picture>
  );
}

function Selecteur({ collection, choisir, textes }) {
  return (
    <fieldset className={styles.selecteur}>
      <legend className={styles.invisible}>{textes.collection}</legend>
      {Object.entries(COLLECTIONS).map(([id, nom]) => (
        <label key={id} className={styles.choix}>
          <input
            type="radio"
            name="collection"
            value={id}
            checked={collection === id}
            onChange={() => choisir(id)}
          />
          <span>{nom}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Visionneuse({ vue, setVue, collection, langue, textes, univers }) {
  const ref = useRef(null);
  const contenu = useRef(null);
  const ouverte = vue !== null;

  useEffect(() => {
    const boite = ref.current;
    if (ouverte && !boite.open) boite.showModal();
    if (!ouverte && boite.open) boite.close();
    document.documentElement.style.overflow = ouverte ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [ouverte]);

  useEffect(() => {
    contenu.current?.scrollTo(0, 0);
  }, [vue]);

  const avancer = (pas) =>
    setVue((v) => {
      const i = RUBRIQUES.indexOf(v.rubrique) + pas;
      return { ...v, rubrique: RUBRIQUES[(i + RUBRIQUES.length) % RUBRIQUES.length] };
    });
  const titre = ouverte ? `${univers.noms[vue.univers]} — ${univers.rubriques[vue.rubrique]}` : "";

  return (
    <dialog
      ref={ref}
      className={styles.visionneuse}
      aria-label={textes.visionneuse}
      onClose={() => setVue(null)}
      onClick={(e) => e.target === e.currentTarget && setVue(null)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") avancer(1);
        if (e.key === "ArrowLeft") avancer(-1);
      }}
    >
      {ouverte && (
        <>
          <div className={styles.barre}>
            <p aria-live="polite">{titre}</p>
            <button type="button" onClick={() => setVue(null)} aria-label={textes.fermer}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div
            ref={contenu}
            className={styles.scene}
            onClick={(e) => e.target === e.currentTarget && setVue(null)}
          >
            <Oeuvre
              key={`${vue.univers}-${collection}-${vue.rubrique}`}
              {...vue}
              collection={collection}
              langue={langue}
              alt={titre}
              sizes="94vw"
              sizesMobile="100vw"
              immediate
            />
          </div>
          <div className={styles.passage}>
            <button type="button" onClick={() => avancer(-1)} aria-label={textes.precedent}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => avancer(1)} aria-label={textes.suivant}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}

export default function HeritageVisite({ langue, textes, univers }) {
  const [collection, setCollection] = useState("intemporel");
  const [vue, setVue] = useState(null);
  const [efface, setEfface] = useState(false);
  const accrochage = useRef(null);

  useEffect(() => {
    const demandee = new URLSearchParams(window.location.search).get("collection");
    if (Object.hasOwn(COLLECTIONS, demandee ?? "")) setCollection(demandee);
  }, []);

  // Le sélecteur s'efface quand on descend, pour laisser les œuvres entières, et
  // revient dès que l'on remonte.
  useEffect(() => {
    let avant = window.scrollY;
    const suivre = () => {
      const y = window.scrollY;
      if (Math.abs(y - avant) < 12) return;
      setEfface(y > avant && accrochage.current.getBoundingClientRect().top < 100);
      avant = y;
    };
    window.addEventListener("scroll", suivre, { passive: true });
    return () => window.removeEventListener("scroll", suivre);
  }, []);

  const choisir = useCallback((id) => {
    setCollection(id);
    const url = new URL(window.location.href);
    if (id === "intemporel") url.searchParams.delete("collection");
    else url.searchParams.set("collection", id);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const tableau = (id, rubrique, tailles) => (
    <figure key={rubrique} className={styles.tableau}>
      <button
        type="button"
        className={styles.cadre}
        aria-label={`${textes.agrandir} : ${univers.noms[id]} — ${univers.rubriques[rubrique]}`}
        onClick={() => setVue({ univers: id, rubrique })}
      >
        <Oeuvre
          key={collection}
          langue={langue}
          univers={id}
          collection={collection}
          rubrique={rubrique}
          alt=""
          {...tailles}
        />
      </button>
      <figcaption>{univers.rubriques[rubrique]}</figcaption>
    </figure>
  );

  return (
    <div className={styles.visite}>
      <nav className={styles.sommaire} aria-label={textes.sommaire}>
        <ul>
          {UNIVERS.map((id) => (
            <li key={id}>
              <a href={`#${id}`}>{univers.noms[id]}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div ref={accrochage} className={`${styles.accrochage} ${efface ? styles.efface : ""}`}>
        <Selecteur collection={collection} choisir={choisir} textes={textes} />
      </div>
      <p className={styles.esprit} aria-live="polite">
        {textes.collections[collection]}
      </p>

      {UNIVERS.map((id) => (
        <section key={id} id={id} className={styles.salle} aria-labelledby={`salle-${id}`}>
          <header className={styles.cartel}>
            <h2 id={`salle-${id}`}>{univers.noms[id]}</h2>
            <p>{textes.ambiances[id]}</p>
          </header>
          <div className={styles.portrait}>
            {tableau(id, HERO, {
              sizes: "(min-width: 1240px) 1080px, 88vw",
              sizesMobile: "82vw",
            })}
          </div>
          <div
            className={styles.cimaise}
            role="group"
            tabIndex={0}
            aria-label={`${textes.rubriques} — ${univers.noms[id]}`}
          >
            {AUTRES.map((rubrique, i) =>
              tableau(id, rubrique, {
                sizes: i < 2 ? "(min-width: 1240px) 560px, 46vw" : "(min-width: 1240px) 370px, 30vw",
                sizesMobile: "70vw",
              })
            )}
          </div>
        </section>
      ))}

      <Visionneuse
        vue={vue}
        setVue={setVue}
        collection={collection}
        langue={langue}
        textes={textes}
        univers={univers}
      />
    </div>
  );
}
