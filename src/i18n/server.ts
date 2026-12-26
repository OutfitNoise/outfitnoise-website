import { notFound } from "next/navigation";
import { locale } from "next/root-params";
import { createTranslator } from "use-intl/core";
import { isLocale, type Locale } from "./config";
import { MESSAGES, type Messages } from "./messages";

export async function getLocale(): Promise<Locale> {
  const value = await locale();
  if (!isLocale(value)) notFound();
  return value;
}

export const translatorFor = (locale: Locale) => createTranslator<Messages>({ locale, messages: MESSAGES[locale] });
export type T = ReturnType<typeof translatorFor>;

/** The translator, the language and the plain messages of the page. Client components get only the part that they show. */
export async function getPage() {
  const locale = await getLocale();
  return { locale, t: translatorFor(locale), messages: MESSAGES[locale] };
}
