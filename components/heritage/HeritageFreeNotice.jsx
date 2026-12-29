"use client";
import { useState } from "react";
import { getImageProps } from "next/image";
import styles from "./HeritageFreeNotice.module.scss";
import { builderCreateUrl } from "./heritage-links";

// Section « Publiez un avis de décès gratuitement » — transformation HERITAGE de
// la section Reeni « Latest Portfolio » (components/homes/home-9/Portfolio.jsx,
// laissé intact pour les 3 autres pages qui l'utilisent). Même structure et
// mêmes classes Reeni (en-tête, pilules des filtres, tab-content / tab-pane,
// bouton, animations d'apparition). Retirés de cette copie : catégories,
// cartes de démonstration, liens de projets, voiles roses, textes anglais.
//
// Le sélecteur Clair / Sombre ne change QUE l'image (démonstration visuelle).
// Le bouton principal en est indépendant.

// Mobile (< 768 px) : option M2 validée PO — mêmes compositions, seules les
// marges noires vides sont réduites (recadrage identique pour Light et Dark,
// 1520 x 910, aucun appareil coupé). Provisoire en attendant un visuel vertical.
const MOBILE_MEDIA = "(max-width: 767.98px)";
const DESKTOP_SIZES =
  "(min-width: 1400px) 1296px, (min-width: 1200px) 1116px, (min-width: 992px) 936px, (min-width: 768px) 696px, 100vw";

// Libellés et descriptions : textes.clair / sombre, textes.imageClaire / imageSombre.
// Les compositions contiennent du texte : une version par langue, mêmes cadrages.
// Français : fichiers PNG d'origine validés PO. EN / ES : versions traduites (16-D).
const THEMES = [{ id: "light" }, { id: "dark" }];
const IMAGES = "/assets/images/heritage/avis-deces";
const source = (theme, langue, mobile = "") =>
  langue === "fr"
    ? `${IMAGES}-${theme}${mobile}.png`
    : `${IMAGES}-${theme}${mobile}-${langue}.webp`;

function Composition({ theme, langue, alt }) {
  const {
    props: { srcSet: mobileSrcSet },
  } = getImageProps({
    alt,
    src: source(theme.id, langue, "-mobile"),
    width: 1520,
    height: 910,
    sizes: "100vw",
  });
  // Les deux ambiances sont chargées d'emblée : la bascule est immédiate.
  const { props: desktopProps } = getImageProps({
    alt,
    src: source(theme.id, langue),
    width: 1672,
    height: 941,
    sizes: DESKTOP_SIZES,
    loading: "eager",
  });
  return (
    <picture>
      <source media={MOBILE_MEDIA} srcSet={mobileSrcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element */}
      <img {...desktopProps} />
    </picture>
  );
}

function CreateButton({ label, href }) {
  const inner = (
    <span className="icon-reverse-wrapper">
      <span className="btn-text">{label}</span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
      <span className="btn-icon">
        <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
      </span>
    </span>
  );
  return (
    <a className="tmp-btn hover-icon-reverse radius-round" href={href}>
      {inner}
    </a>
  );
}

export default function HeritageFreeNotice({ langue, textes }) {
  const [active, setActive] = useState("light");
  const libelles = { light: textes.clair, dark: textes.sombre };
  const descriptions = { light: textes.imageClaire, dark: textes.imageSombre };

  return (
    <section
      className={`tmp-portfolio-area tmp-section-gapTop ${styles.freeNotice}`}
      id="portfolio"
    >
      <div className="container">
        <div className="section-head mb--60">
          <div className="section-sub-title center-title tmp-scroll-trigger tmp-fade-in animation-order-1">
            <span className="subtitle">{textes.intitule}</span>
          </div>
          <h2 className="title split-collab tmp-scroll-trigger tmp-fade-in animation-order-2">
            {textes.titre}
          </h2>
          <p className="description section-sm tmp-scroll-trigger tmp-fade-in animation-order-3">
            {textes.description}
          </p>
        </div>

        <div className="latest-portfolio-tabs-area">
          {/* Composition : Light par défaut, Dark au choix (même format → aucun saut) */}
          <div
            id="heritage-avis-apercu"
            className={`tab-content tmp-scroll-trigger tmp-fade-in animation-order-4 ${styles.preview}`}
          >
            {THEMES.map((theme) => (
              <div
                key={theme.id}
                className={`tab-pane fade ${active === theme.id ? "show active" : ""}`}
              >
                <Composition theme={theme} langue={langue} alt={descriptions[theme.id]} />
              </div>
            ))}
          </div>

          {/* Sélecteur d'ambiance : pilules des filtres Reeni, 2 choix */}
          <ul
            className={`nav nav-tabs tmp-scroll-trigger tmp-fade-in animation-order-5 ${styles.switcher}`}
            role="group"
            aria-label={textes.ambiance}
          >
            {THEMES.map((theme) => (
              <li key={theme.id} role="presentation">
                <button
                  type="button"
                  className={`nav-link ${active === theme.id ? "active" : ""}`}
                  aria-pressed={active === theme.id}
                  aria-controls="heritage-avis-apercu"
                  onClick={() => setActive(theme.id)}
                >
                  {libelles[theme.id]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Parcours commercial : indépendant du sélecteur */}
        <div className={`tmp-scroll-trigger tmp-fade-in animation-order-6 ${styles.cta}`}>
          <CreateButton label={textes.creer} href={builderCreateUrl(langue)} />
          <p className={styles.note}>{textes.note}</p>
          <p className={styles.conditions}>{textes.conditions}</p>
        </div>
      </div>
    </section>
  );
}
