import { FILMS } from "@/data/heritage-films";
import { getTextes } from "@/data/heritage-textes";
import { ancre } from "@/lib/langues";
import { builderCreateUrl } from "./heritage-links";
import HeritageFooter from "./HeritageFooter";
import HeritageHeader from "./HeritageHeader";
import HeritageVisite from "./HeritageVisite";
import { policesHeritage } from "./polices";
import styles from "./HeritageGalerie.module.scss";

// Page « Nos univers » : galerie d'art des douze identités HERITAGE, la même
// dans les trois langues. Entièrement statique : ni compte, ni hommage en ligne,
// ni formulaire. La création se fait dans le Builder, seul moteur d'HERITAGE.
export default function HeritageGalerie({ langue }) {
  const t = getTextes(langue);
  const lienFilm = FILMS[langue] ? ancre(langue, "film") : null;
  return (
    <>
      <HeritageHeader
        langue={langue}
        textes={t.entete}
        marque={t.marque}
        bientot={t.bientot}
        lienFilm={lienFilm}
        page="univers"
      />
      <main className={`${styles.galerie} ${policesHeritage}`} id="galerie">
        <header className={styles.entree}>
          <p className={styles.intitule}>{t.galerie.intitule}</p>
          <h1 className={styles.titre}>{t.galerie.titre}</h1>
          <p className={styles.introduction}>{t.galerie.introduction}</p>
        </header>
        <HeritageVisite langue={langue} textes={t.galerie} univers={t.univers} />
        <section className={styles.sortie} aria-labelledby="galerie-invitation">
          <span className={styles.filet} aria-hidden="true" />
          <h2 id="galerie-invitation" className={styles.sousTitre}>
            {t.galerie.invitationTitre}
          </h2>
          <p className={styles.introduction}>{t.galerie.invitation}</p>
          <a className="tmp-btn hover-icon-reverse radius-round" href={builderCreateUrl(langue)}>
            <span className="icon-reverse-wrapper">
              <span className="btn-text">{t.galerie.creer}</span>
              <span className="btn-icon">
                <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
              </span>
              <span className="btn-icon">
                <i className="fa-sharp fa-regular fa-arrow-right" aria-hidden="true" />
              </span>
            </span>
          </a>
          <a className={styles.retour} href={ancre(langue, "univers")}>
            {t.galerie.accueil}
          </a>
          <p className={styles.fiction}>{t.univers.fiction}</p>
        </section>
      </main>
      <HeritageFooter
        langue={langue}
        textes={t.pied}
        marque={{ hautDePage: t.marque.accueil }}
        signature={t.signature}
      />
    </>
  );
}
