# HERITAGE Hommage — site vitrine

## Langues

| Langue | Adresse | Textes |
|---|---|---|
| Français | `/` | `data/heritage-textes/fr.js` |
| Anglais (américain) | `/en` | `data/heritage-textes/en.js` |
| Espagnol (« usted ») | `/es` | `data/heritage-textes/es.js` |

- **Modifier un texte** : changer la même ligne dans les trois fichiers. `npm test` refuse un texte manquant, vide ou resté en français.
- **Choix de la langue** : `lib/language-routing.js`, à la racine `/` seulement. Un choix (`/?langue=en`) est gardé un an dans le cookie `heritage_langue`, qui ne contient que ce code.
- **Film** : l'adresse de chaque version vient des variables `HERITAGE_FILM_FR`, `HERITAGE_FILM_EN` et `HERITAGE_FILM_ES` (`data/heritage-films.js`), lues à la construction du site. Une langue sans adresse masque la section. Dépôt public : ne jamais y déposer les films ; en local, `public/film-prive/` est ignoré par Git.
- **Hébergement du film** : Mux, dans un environnement réservé à la vitrine, distinct de celui des familles. Valeur de chaque variable : `mux:<identifiant de lecture>`. Le lecteur (`HeritageLecteur.jsx`) se charge au clic, sans traceur ni cookie, et propose « Réessayer » si la lecture échoue.
- **Crédits du film** : affichés sous le film (`PIANO` dans `data/heritage-films.js`). Celui du piano est exigé par sa licence (CC BY 3.0) : ne pas le retirer.
- **Polices** : servies par le site (`components/heritage/polices/`, licences OFL jointes). Ni la construction ni les pages HERITAGE n'interrogent Google.
- **Avis de décès** : une composition par langue, `avis-deces-*` dans `public/assets/images/heritage/`.
- **Pages d'information** : versions de travail, en français seulement.

Les pages publiées sont dans `app/(fr)`, `app/(en)` et `app/(es)`. Les démos du template d'origine sont dans `app/(demos)` : elles ne répondent pas en production.

## Galerie des univers

Adresses : `/univers`, `/en/universes`, `/es/universos`. Douze identités : six univers, chacun en Intemporel et en Épure (`?collection=epure`).

- **Images** : captures fixes du moteur de rendu du Builder, avec des personnes et des messages fictifs, dans `public/assets/images/heritage/univers/<univers>-<collection>/<langue>/`. Une image remplacée doit garder sa taille, ou mettre à jour `data/heritage-univers-dimensions.js` (`npm test` le vérifie).
- **Noms** : les identifiants sont ceux du Builder ; « universel » s'affiche « Essence ». Les noms et descriptions sont dans les fichiers de textes, clés `univers` et `galerie`.
- **Aucune création ici** : « Créer mon hommage » ouvre le Builder.

## Vérifier

```bash
npm ci
npm test
npm run build
```

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
