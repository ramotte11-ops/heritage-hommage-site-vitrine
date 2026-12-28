"use client";
import { Playfair_Display, EB_Garamond } from "next/font/google";
import { toast } from "react-toastify";
import HeritageLogo from "./HeritageLogo";
import styles from "./HeritageFooter.module.scss";
import { LEGAL_SLUGS } from "@/data/heritage-legal-slugs";
import { ancre } from "@/lib/langues";

// Footer HERITAGE — remplace sur /index-09 le Footer Reeni
// (components/footers/Footer1.jsx, laissé intact pour les autres pages).
// Logo et rameau du header (HeritageLogo), mêmes polices et mêmes variables
// que le header (déclarations identiques : fichiers et classes partagés).

const titleFont = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--hh-title",
});
const textFont = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--hh-text",
});

// Navigation vers les sections réelles de la landing (adresses absolues :
// le footer est aussi affiché sur les pages d'information).
const NAV = [
  { id: "accueil", ancre: "home" },
  { id: "fonctionnement", ancre: "comment-ca-marche" },
  { id: "engagement", ancre: "engagement" },
  { id: "faq", ancre: "faq" },
  { id: "contact", ancre: "contact" },
];

// Destination pas encore disponible : aucun faux lien, un bouton qui l'indique.
function PendingLink({ label, className, pending }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => toast.info(pending, { autoClose: 4000 })}
    >
      {label}
    </button>
  );
}

export default function HeritageFooter({ langue, textes, marque, signature }) {
  return (
    <footer className={`${styles.footer} ${titleFont.variable} ${textFont.variable}`}>
      <div className="container">
        <div className={styles.main}>
          <div className={styles.identity}>
            <a href={ancre(langue, "home")} className={styles.brand} aria-label={marque.hautDePage}>
              <HeritageLogo />
            </a>
            <p className={styles.signature}>
              <span className={styles.signaturePart}>{signature[0]}</span>{" "}
              <span className={styles.signaturePart}>{signature[1]}</span>
            </p>
            <p className={styles.tagline}>{textes.accroche}</p>
          </div>

          <nav className={styles.nav} aria-label={textes.navigation}>
            <ul className={styles.navList}>
              {NAV.map((item) => (
                <li key={item.id}>
                  <a className={styles.navLink} href={ancre(langue, item.ancre)}>
                    {textes[item.id]}
                  </a>
                </li>
              ))}
              <li>
                <PendingLink
                  label={textes.partenaires}
                  pending={textes.partenairesBientot}
                  className={styles.navLink}
                />
              </li>
            </ul>
          </nav>
        </div>

        <div className={styles.bottom}>
          <ul className={styles.legal} aria-label={textes.informations}>
            {/* Pages d'information : en français dans les trois langues, jusqu'à
                leur version définitive ; EN et ES le précisent. */}
            {LEGAL_SLUGS.map((slug) => (
              <li key={slug}>
                <a className={styles.legalLink} href={`/informations/${slug}`} hrefLang="fr">
                  {textes.legal[slug]}
                </a>
              </li>
            ))}
          </ul>
          <p className={styles.copyright}>{textes.droits}</p>
        </div>
      </div>
    </footer>
  );
}
