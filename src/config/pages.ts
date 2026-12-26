/** Every page, in the order of the sitemap. The path is the same in every language. */
export const PAGES = {
  home: "",
  features: "/features",
  themes: "/themes",
  selfHosting: "/self-hosting",
  community: "/community",
  faq: "/faq",
  contact: "/contact",
  imprint: "/imprint",
  privacy: "/privacy",
} as const;
export type PageId = keyof typeof PAGES;
export const PAGE_IDS = Object.keys(PAGES) as PageId[];
export const MAIN_NAV = ["features", "themes", "selfHosting", "community", "faq"] as const satisfies readonly PageId[];
