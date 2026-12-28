import { SITE_ORIGIN } from "@/lib/heritage-metadata";

// Sans effet pendant la phase privée : private-access.js protège aussi cette
// adresse et demande aux moteurs de ne rien indexer.
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
  };
}
