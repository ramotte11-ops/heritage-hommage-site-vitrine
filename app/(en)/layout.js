import HeritageDocument from "@/components/heritage/HeritageDocument";
import { SITE_ORIGIN } from "@/lib/heritage-metadata";

export const metadata = { metadataBase: new URL(SITE_ORIGIN) };

export default function Layout({ children }) {
  return <HeritageDocument langue="en">{children}</HeritageDocument>;
}
