/** Everything that depends on which languages exist starts here. See docs/development.md for adding one. */
export const LOCALES = {
  en: { nativeName: "English", dir: "ltr", openGraph: "en_GB" },
  de: { nativeName: "Deutsch", dir: "ltr", openGraph: "de_DE" },
} as const satisfies Record<string, { nativeName: string; dir: "ltr" | "rtl"; openGraph: string }>;
export type Locale = keyof typeof LOCALES;
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_LIST = Object.keys(LOCALES) as Locale[];

export const isLocale = (value: unknown): value is Locale => typeof value === "string" && Object.hasOwn(LOCALES, value);

/** The first supported language of an Accept-Language header, by weight. English when there is none. */
export function fromAcceptLanguage(header: string | null | undefined): Locale {
  const wanted = (header ?? "")
    .slice(0, 500)
    .split(",")
    .map((part) => {
      const [tag = "", ...parameters] = part.split(";");
      const q = Number(
        parameters
          .find((p) => p.trim().startsWith("q="))
          ?.trim()
          .slice(2) ?? 1,
      );
      return { language: tag.trim().toLowerCase().split("-")[0], q: Number.isFinite(q) ? q : 0 };
    })
    .filter((w) => w.q > 0)
    .sort((a, b) => b.q - a.q);
  return wanted.map((w) => w.language).find(isLocale) ?? DEFAULT_LOCALE;
}

/** "/de/features" in English is "/en/features". */
export const inLocale = (pathname: string, locale: Locale) => `/${locale}${pathname.replace(/^\/[^/]+/, "")}`;
