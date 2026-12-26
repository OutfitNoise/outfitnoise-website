import type { Metadata } from "next";
import { PAGES, type PageId } from "@/config/pages";
import { DEFAULT_LOCALE, LOCALE_LIST, LOCALES } from "@/i18n/config";
import { getPage } from "@/i18n/server";

export const languageAlternates = (page: PageId, base = "") => ({
  ...Object.fromEntries(LOCALE_LIST.map((l) => [l, `${base}/${l}${PAGES[page]}`])),
  "x-default": `${base}/${DEFAULT_LOCALE}${PAGES[page]}`,
});

/** Title, description, canonical address, languages and social cards of one page. */
export async function pageMetadata(page: PageId, more: Metadata = {}): Promise<Metadata> {
  const { locale, messages } = await getPage();
  const { title, description } = messages.meta[page];
  const image = { url: `/branding/social-${locale}.png`, width: 1200, height: 630, alt: messages.meta.socialAlt };
  return {
    title: page === "home" ? { absolute: title } : title,
    description,
    alternates: { canonical: `/${locale}${PAGES[page]}`, languages: languageAlternates(page) },
    openGraph: {
      type: "website",
      siteName: "OUTFITNOISE",
      title,
      description,
      url: `/${locale}${PAGES[page]}`,
      locale: LOCALES[locale].openGraph,
      alternateLocale: LOCALE_LIST.filter((l) => l !== locale).map((l) => LOCALES[l].openGraph),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    ...more,
  };
}
