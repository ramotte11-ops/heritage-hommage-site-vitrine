// Adresse de travail historique de la landing HERITAGE, consultable en
// développement ; en production, middleware.js la redirige vers la racine.
import HeritageLanding from "@/components/heritage/HeritageLanding";

export const metadata = { title: "HERITAGE Hommage — aperçu de développement" };

export default function page() {
  return <HeritageLanding langue="fr" />;
}
