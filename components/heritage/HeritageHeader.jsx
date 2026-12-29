"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Playfair_Display, EB_Garamond } from "next/font/google";
import { toast } from "react-toastify";
import HeritageLogo from "./HeritageLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import { builderOwnerUrl } from "./heritage-links";
import { CHEMINS_UNIVERS, ancre } from "@/lib/langues";
import styles from "./HeritageHeader.module.scss";

// Mêmes polices que le Hero Élise (fichiers identiques, servis une seule fois).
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

// Navigation progressive : tant que href vaut null, l'entrée reste un <button>
// (aucun faux lien) et affiche « bientôt disponible ».
function navItems(langue, textes, lienFilm) {
  return [
    { id: "decouvrir", label: textes.decouvrir, href: lienFilm },
    { id: "hommages", label: textes.hommages, href: CHEMINS_UNIVERS[langue] },
    // Mission 013B (autorisation PO) : section « Comment ça marche ».
    {
      id: "fonctionnement",
      label: textes.fonctionnement,
      href: ancre(langue, "comment-ca-marche"),
    },
  ];
}

// Même seuil que le header Reeni d'origine (LayoutWrapper).
const STICKY_OFFSET = 150;

function NavEntry({ item, className, onNavigate, pendingMessage }) {
  if (item.href) {
    return (
      <Link href={item.href} className={className} onClick={onNavigate}>
        {item.label}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onNavigate?.();
        toast.info(pendingMessage, { autoClose: 4000 });
      }}
    >
      {item.label}
    </button>
  );
}

// `page` : page affichée (lib/langues.js, PAGES), gardée quand on change de langue.
export default function HeritageHeader({
  langue,
  textes,
  marque,
  bientot,
  lienFilm,
  page = "accueil",
}) {
  const items = navItems(langue, textes, lienFilm);
  const ownerSpace = {
    id: "owner-space",
    label: textes.espace,
    href: builderOwnerUrl(langue),
  };
  const [sticky, setSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelRef = useRef(null);

  // Header fixe au défilement.
  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > STICKY_OFFSET);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(false);
    if (restoreFocus) toggleRef.current?.focus();
  }, []);

  // Menu mobile : Échap, piège de focus, défilement de page bloqué.
  useEffect(() => {
    if (!menuOpen) return;
    const panel = panelRef.current;
    const focusables = () =>
      [...panel.querySelectorAll("button, a[href]")].filter(
        (el) => !el.disabled
      );
    focusables()[0]?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key === "Tab") {
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen, closeMenu]);

  // Le menu mobile se referme si l'écran repasse en desktop.
  useEffect(() => {
    if (!menuOpen) return;
    const mq = window.matchMedia("(min-width: 992px)");
    const onChange = (e) => e.matches && closeMenu(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menuOpen, closeMenu]);

  return (
    <header
      className={`${styles.header} ${sticky ? styles.isSticky : ""} ${titleFont.variable} ${textFont.variable}`}
    >
      <div className={styles.bar}>
        <a
          href={page === "accueil" ? "#home" : ancre(langue, "home")}
          className={styles.brand}
          aria-label={page === "accueil" ? marque.hautDePage : marque.accueil}
        >
          <HeritageLogo />
        </a>

        <nav className={styles.desktopNav} aria-label={textes.navigation}>
          <ul className={styles.navList}>
            {items.map((item) => (
              <li key={item.id}>
                <NavEntry
                  item={item}
                  className={styles.navLink}
                  pendingMessage={bientot.section}
                />
              </li>
            ))}
          </ul>
          <LanguageSwitcher langue={langue} label={textes.langues} page={page} />
          <NavEntry item={ownerSpace} className={styles.cta} />
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className={styles.burger}
          aria-label={menuOpen ? textes.fermer : textes.ouvrir}
          aria-expanded={menuOpen}
          aria-controls="heritage-mobile-menu"
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
        >
          <span className={styles.burgerLines} aria-hidden="true" />
        </button>
      </div>

      {/* Menu mobile (< 992 px) */}
      <div
        id="heritage-mobile-menu"
        ref={panelRef}
        className={`${styles.mobileMenu} ${menuOpen ? styles.isOpen : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={textes.menu}
        hidden={!menuOpen}
      >
        <div className={styles.bar}>
          <span className={styles.brand}>
            <HeritageLogo />
          </span>
          <button
            type="button"
            className={styles.close}
            aria-label={textes.fermer}
            onClick={() => closeMenu()}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <nav aria-label={textes.navigationMobile}>
          <ul className={styles.mobileList}>
            {items.map((item) => (
              <li key={item.id}>
                <NavEntry
                  item={item}
                  className={styles.mobileLink}
                  onNavigate={() => closeMenu(false)}
                  pendingMessage={bientot.section}
                />
              </li>
            ))}
            <li>
              <NavEntry
                item={ownerSpace}
                className={styles.mobileLink}
                onNavigate={() => closeMenu(false)}
              />
            </li>
          </ul>
        </nav>
        <LanguageSwitcher langue={langue} label={textes.langues} page={page} mobile />
      </div>
    </header>
  );
}
