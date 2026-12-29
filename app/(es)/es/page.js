import HeritageLanding from "@/components/heritage/HeritageLanding";
import { metadataAccueil } from "@/lib/heritage-metadata";

export const metadata = metadataAccueil("es");

export default function Page() {
  return <HeritageLanding langue="es" />;
}
