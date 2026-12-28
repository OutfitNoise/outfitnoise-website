import type { PageId } from "@/config/pages";
import { getPage } from "@/i18n/server";
import { pageGraph } from "@/lib/structured-data";

/** Structured data for search engines. "<" is escaped, so no text can end the script element. */
export async function JsonLd({ page }: { page: PageId }) {
  const { locale, messages } = await getPage();
  const data = { "@context": "https://schema.org", ...pageGraph(page, locale, messages) };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
