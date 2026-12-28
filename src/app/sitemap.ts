import type { MetadataRoute } from "next";
import { legalComplete } from "@/config/owner";
import { PAGE_IDS, PAGES } from "@/config/pages";
import { SITE_URL } from "@/config/site";
import { LOCALE_LIST } from "@/i18n/config";
import { languageAlternates } from "@/lib/metadata";
import { pageShots } from "@/lib/structured-data";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGE_IDS.filter((id) => legalComplete || (id !== "imprint" && id !== "privacy")).flatMap((id) =>
    LOCALE_LIST.map((locale) => ({
      url: `${SITE_URL}/${locale}${PAGES[id]}`,
      alternates: { languages: languageAlternates(id, SITE_URL) },
      images: pageShots(id, locale),
    })),
  );
}
