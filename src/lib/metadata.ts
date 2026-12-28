import type { Metadata } from "next";
import { PAGES, type PageId } from "@/config/pages";
import { DEFAULT_LOCALE, LOCALE_LIST, LOCALES, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { getPage } from "@/i18n/server";

export const languageAlternates = (page: PageId, base = "") => ({
  ...Object.fromEntries(LOCALE_LIST.map((l) => [l, `${base}/${l}${PAGES[page]}`])),
  "x-default": `${base}/${DEFAULT_LOCALE}${PAGES[page]}`,
});

/** The card that other apps show for a link. Pages without a picture of their own use the one of the home page. */
export function socialImage(page: PageId, locale: Locale, { meta }: Messages) {
  const id = page in meta.social ? (page as keyof typeof meta.social) : "home";
  return { url: `/social/${locale}/${id}.jpg`, type: "image/jpeg", width: 1200, height: 630, alt: meta.social[id].alt };
}

/** Title, description, canonical address, languages and social cards of one page. */
export async function pageMetadata(page: PageId, more: Metadata = {}): Promise<Metadata> {
  const { locale, messages } = await getPage();
  const { title, description } = messages.meta[page];
  const image = socialImage(page, locale, messages);
  return {
    title: page === "home" ? { absolute: title } : title,
    description,
    // Without this, search engines may show only a small picture and a short text.
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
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
