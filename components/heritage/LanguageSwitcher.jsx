import { LANGUES, NOMS_DES_LANGUES, lienDeChoix } from "@/lib/langues";
import styles from "./LanguageSwitcher.module.scss";

// Sélecteur « FR · EN · ES ». De simples liens : le serveur mémorise le choix
// et ouvre la page (lib/language-routing.js), même sans JavaScript.
// <a> et non <Link> : un préchargement ne doit jamais enregistrer un choix.
export default function LanguageSwitcher({ langue, label, page, mobile = false }) {
  return (
    <ul className={`${styles.liste} ${mobile ? styles.mobile : ""}`} aria-label={label}>
      {LANGUES.map((code) => (
        <li key={code}>
          <a
            href={lienDeChoix(code, page)}
            lang={code}
            hrefLang={code}
            className={styles.lien}
            aria-label={`${code.toUpperCase()} — ${NOMS_DES_LANGUES[code]}`}
            aria-current={code === langue ? "true" : undefined}
          >
            {mobile ? NOMS_DES_LANGUES[code] : code.toUpperCase()}
          </a>
        </li>
      ))}
    </ul>
  );
}
