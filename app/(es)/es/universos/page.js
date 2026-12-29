import HeritageGalerie from "@/components/heritage/HeritageGalerie";
import { metadataUnivers } from "@/lib/heritage-metadata";

export const metadata = metadataUnivers("es");

export default function Page() {
  return <HeritageGalerie langue="es" />;
}
