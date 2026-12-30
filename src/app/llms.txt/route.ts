import { PAGE_IDS, PAGES } from "@/config/pages";
import { docsLink, LINKS, SITE_URL } from "@/config/site";
import { DEFAULT_LOCALE, LOCALE_LIST, LOCALES } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";

export const dynamic = "force-static";

/** The website in short for AI assistants, see https://llmstxt.org. It says only what the pages say. */
export function GET() {
  const m = MESSAGES[DEFAULT_LOCALE];
  const link = (name: string, url: string, text?: string) => `- [${name}](${url})${text ? `: ${text}` : ""}`;
  const text = [
    `# OUTFITNOISE\n\n> ${m.meta.home.description}`,
    m.faq.items.what.answer,
    `## Pages\n\n${PAGE_IDS.map((id) => link(m.nav[id], `${SITE_URL}/${DEFAULT_LOCALE}${PAGES[id]}`, m.meta[id].description)).join("\n")}`,
    `## Features\n\n${Object.values(m.features.items)
      .map(({ title, text }) => `- ${title}: ${text}`)
      .join("\n")}`,
    `## Questions\n\n${Object.values(m.faq.items)
      .map(({ question, answer }) => `### ${question}\n\n${answer}`)
      .join("\n\n")}`,
    `## Documentation and source\n\n${[
      link(m.hosting.docs.installation, docsLink(DEFAULT_LOCALE, "installation")),
      link(m.common.docs, docsLink(DEFAULT_LOCALE)),
      link("GitHub", LINKS.github),
      link("Discord", LINKS.discord),
      link(m.footer.roadmap, LINKS.roadmap),
    ].join("\n")}`,
    `## Languages\n\n${LOCALE_LIST.map((l) => link(LOCALES[l].nativeName, `${SITE_URL}/${l}`)).join("\n")}`,
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
