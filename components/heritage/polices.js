import { Playfair_Display, EB_Garamond } from "next/font/google";

// Polices HERITAGE du header et du Hero, pour les sections de la galerie
// (déclarations identiques : les mêmes fichiers sont servis une seule fois).
const titre = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--hh-title",
});
const texte = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--hh-text",
});

export const policesHeritage = `${titre.variable} ${texte.variable}`;
