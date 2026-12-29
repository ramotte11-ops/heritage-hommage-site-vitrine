import localFont from "next/font/local";

// Polices HERITAGE du header, du Hero, des sections et du footer. Fichiers du
// dépôt (./polices, licences OFL jointes), et non next/font/google : celui-ci
// interroge Google à chaque construction, qui échouait par intermittence.
// Mêmes fichiers que ceux de Google, limités de même aux caractères latins.
const titre = localFont({
  src: [
    { path: "./polices/playfair-display.woff2", weight: "400 900", style: "normal" },
    { path: "./polices/playfair-display-italique.woff2", weight: "400 900", style: "italic" },
  ],
  display: "swap",
  variable: "--hh-title",
  adjustFontFallback: "Times New Roman",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});
const texte = localFont({
  src: [{ path: "./polices/eb-garamond.woff2", weight: "400 500", style: "normal" }],
  display: "swap",
  variable: "--hh-text",
  adjustFontFallback: "Times New Roman",
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

export const policesHeritage = `${titre.variable} ${texte.variable}`;
