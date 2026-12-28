import HeritageLanding from "@/components/heritage/HeritageLanding";
import { metadataAccueil } from "@/lib/heritage-metadata";

export const metadata = metadataAccueil("fr");

export default function Page() {
  return <HeritageLanding langue="fr" />;
}
