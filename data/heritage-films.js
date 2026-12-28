// Film de découverte HERITAGE, une version par langue.
//
// null : pas de film dans cette langue. La section est masquée et les boutons
// « Découvrir HERITAGE » gardent leur message provisoire. Il suffit de
// renseigner une langue pour y faire apparaître le film et raccorder les boutons.
//
// Deux formes acceptées :
//   { type: "mux", id: "<identifiant de lecture public Mux>", affiche: "/assets/…jpg" }
//   { type: "fichier", src: "/assets/….mp4", affiche: "/assets/…jpg" }
//
// ATTENTION : ce dépôt est public. Ne pas y déposer le film ou son affiche
// avant la décision d'ouverture.
export const FILMS = {
  fr: null, // en attente : hébergement et version sans « Maquette privée » (16-D)
  en: null, // film anglais à tourner (16-D)
  es: null, // film espagnol à tourner (16-D)
};
