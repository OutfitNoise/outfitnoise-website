import { Plus } from "lucide-react";
import { PageHead } from "@/components/sections/page-head";
import { ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { PAGES } from "@/config/pages";
import { LINKS } from "@/config/site";
import type { Messages } from "@/i18n/messages";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("faq");

type Faq = Messages["faq"];
const GROUPS: Record<keyof Faq["groups"], (keyof Faq["items"])[]> = {
  start: ["what", "free", "host", "knowledge", "phone", "appearance"],
  ai: ["providers", "key", "cost"],
  data: ["images", "external", "people"],
  project: ["contribute", "commercial"],
};

export default async function FaqPage() {
  const { locale, messages: m } = await getPage();
  const { groups, items } = m.faq;
  return (
    <>
      <JsonLd
        data={{
          "@type": "FAQPage",
          inLanguage: locale,
          mainEntity: Object.values(items).map(({ question, answer }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: { "@type": "Answer", text: answer },
          })),
        }}
      />
      <PageHead title={m.faq.title} lead={m.faq.lead} />
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((group) => (
        <section key={group} aria-labelledby={`${group}-title`} className="border-t border-line-strong">
          <div className="page grid gap-6 py-10 lg:grid-cols-[4fr_8fr] lg:py-16">
            <h2 id={`${group}-title`} className="type-heading text-heading">
              {groups[group]}
            </h2>
            <div>
              {GROUPS[group].map((id) => (
                <details key={id} id={id} className="faq group border-b border-line">
                  <summary className="flex min-h-16 list-none items-center justify-between gap-4 py-3 type-heading text-sub hover:text-primary">
                    {items[id].question}
                    <Plus aria-hidden className="size-6 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="max-w-2xl pb-6 text-secondary">{items[id].answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ))}
      <section className="border-t border-line-strong">
        <div className="page section">
          <h2>{m.faq.moreTitle}</h2>
          <p className="mt-3 text-lead text-secondary">{m.faq.moreText}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink look="primary" href={`/${locale}${PAGES.contact}`}>
              {m.nav.contact}
            </ButtonLink>
            <ButtonLink href={LINKS.docs}>{m.common.docs}</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
