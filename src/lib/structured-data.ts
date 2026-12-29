import { PAGES, type PageId } from "@/config/pages";
import { shotFile, type ShotId } from "@/config/shots";
import { docsLink, LINKS, SITE_URL } from "@/config/site";
import { LOCALE_LIST, type Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { socialImage } from "@/lib/metadata";

const ORGANIZATION = `${SITE_URL}/#organization`;
const WEBSITE = `${SITE_URL}/#website`;
const APP = `${SITE_URL}/#app`;

/** The screens that say most about a page. They also stand in the sitemap. */
export const PAGE_SHOTS: Partial<Record<PageId, ShotId[]>> = {
  home: ["today", "closet", "rating"],
  features: [
    "closet",
    "item",
    "scan",
    "accessories",
    "today",
    "rating",
    "noise-ai",
    "style-dna",
    "setup",
    "appearance",
    "ai-settings",
    "invitations",
  ],
  themes: ["appearance"],
};
export const pageShots = (page: PageId, locale: Locale) => (PAGE_SHOTS[page] ?? []).map((id) => SITE_URL + shotFile(locale, id, "desktop"));

const app = (locale: Locale, m: Messages) => ({
  "@type": "SoftwareApplication",
  "@id": APP,
  name: "OUTFITNOISE",
  description: m.meta.home.description,
  url: `${SITE_URL}/${locale}`,
  image: SITE_URL + socialImage("home", locale, m).url,
  screenshot: pageShots("home", locale),
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Linux (Docker)",
  featureList: Object.values(m.features.items).map(({ title }) => title),
  inLanguage: LOCALE_LIST,
  isAccessibleForFree: true,
  // The app itself costs nothing. There are no ratings here, because nobody has collected any.
  offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
  license: "https://www.gnu.org/licenses/agpl-3.0.html",
  downloadUrl: LINKS.releases,
  softwareHelp: { "@type": "CreativeWork", url: docsLink(locale) },
  sameAs: LINKS.github,
  publisher: { "@id": ORGANIZATION },
});

/** What a page is, who is behind it and where it stands on the website. Only facts that a visitor can also read. */
export function pageGraph(page: PageId, locale: Locale, m: Messages) {
  const url = `${SITE_URL}/${locale}${PAGES[page]}`;
  const { title, description } = m.meta[page];
  const step = (id: PageId, position: number) => ({
    "@type": "ListItem",
    position,
    name: m.nav[id],
    item: `${SITE_URL}/${locale}${PAGES[id]}`,
  });
  return {
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANIZATION,
        name: "OUTFITNOISE",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/branding/icon-512.png`, width: 512, height: 512 },
        sameAs: [LINKS.organization, LINKS.discord],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE,
        name: "OUTFITNOISE",
        alternateName: "Outfit Noise",
        url: SITE_URL,
        inLanguage: LOCALE_LIST,
        publisher: { "@id": ORGANIZATION },
      },
      {
        "@type": page === "faq" ? "FAQPage" : page === "contact" ? "ContactPage" : "WebPage",
        "@id": `${url}#page`,
        url,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { "@id": WEBSITE },
        primaryImageOfPage: { "@type": "ImageObject", url: SITE_URL + socialImage(page, locale, m).url },
        ...(page === "home" ? { mainEntity: { "@id": APP } } : { breadcrumb: { "@id": `${url}#breadcrumb` } }),
        ...(page === "faq" && {
          mainEntity: Object.values(m.faq.items).map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }),
      },
      page === "home"
        ? app(locale, m)
        : { "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`, itemListElement: [step("home", 1), step(page, 2)] },
    ],
  };
}
