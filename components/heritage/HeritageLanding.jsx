import { FILMS } from "@/data/heritage-films";
import { COLLECTIONS } from "@/data/heritage-univers";
import { getTextes } from "@/data/heritage-textes";
import { ancre } from "@/lib/langues";
import HeritageHeader from "./HeritageHeader";
import HeroElise from "./HeroElise";
import HeritageFilm from "./HeritageFilm";
import HeritageEssence from "./HeritageEssence";
import HeritageMemories from "./HeritageMemories";
import HeritageUnivers from "./HeritageUnivers";
import HeritageFreeNotice from "./HeritageFreeNotice";
import HeritageHowItWorks from "./HeritageHowItWorks";
import HeritageCommitment from "./HeritageCommitment";
import HeritageFaq from "./HeritageFaq";
import HeritageContact from "./HeritageContact";
import HeritageFooter from "./HeritageFooter";

// Page d'accueil HERITAGE, la même composition validée pour les trois langues :
// seuls les textes changent (data/heritage-textes).
export default function HeritageLanding({ langue }) {
  const t = getTextes(langue);
  const film = FILMS[langue];
  const lienFilm = film ? ancre(langue, "film") : null;
  return (
    <>
      <HeritageHeader
        langue={langue}
        textes={t.entete}
        marque={t.marque}
        bientot={t.bientot}
        lienFilm={lienFilm}
      />
      <HeroElise langue={langue} textes={t.hero} bientot={t.bientot} lienFilm={lienFilm} />
      {film && <HeritageFilm film={film} textes={t.film} />}
      <HeritageEssence textes={t.essence} bientot={t.bientot} lienFilm={lienFilm} />
      <HeritageMemories textes={t.souvenirs} />
      <HeritageUnivers
        langue={langue}
        textes={t.univers}
        collection={COLLECTIONS.intemporel}
      />
      <HeritageFreeNotice langue={langue} textes={t.avis} />
      <HeritageHowItWorks textes={t.fonctionnement} signature={t.signature} />
      <HeritageCommitment langue={langue} textes={t.engagement} />
      <HeritageFaq langue={langue} textes={t.faq} />
      <HeritageContact textes={t.contact} />
      <HeritageFooter
        langue={langue}
        textes={t.pied}
        marque={t.marque}
        signature={t.signature}
      />
    </>
  );
}
