import { BookOpen } from "lucide-react";
import { PageHead } from "@/components/sections/page-head";
import { JsonLd } from "@/components/ui/json-ld";
import { Terminal } from "@/components/sections/terminal";
import { ButtonLink } from "@/components/ui/button";
import { ArrowLink } from "@/components/ui/links";
import { INSTALL_COMMANDS } from "@/config/commands";
import { docsLink } from "@/config/site";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("selfHosting");

/** A list of terms with long explanations, on lines instead of in boxes. */
const Facts = ({ items }: { items: { title: string; text: string }[] }) => (
  <dl className="border-t border-line-strong">
    {items.map(({ title, text }) => (
      <div key={title} className="grid gap-1 border-b border-line py-5 md:grid-cols-[14rem_1fr] md:gap-8">
        <dt className="type-heading text-sub">{title}</dt>
        <dd className="max-w-2xl text-secondary">{text}</dd>
      </div>
    ))}
  </dl>
);

export default async function SelfHostingPage() {
  const { locale, messages: m } = await getPage();
  const h = m.hosting;
  return (
    <>
      <JsonLd page="selfHosting" />
      <PageHead title={h.title} lead={h.lead}>
        <ButtonLink
          look="primary"
          size="tall"
          href={docsLink(locale, "installation")}
          className="mt-8 max-w-full wrap-anywhere hyphens-auto"
        >
          {h.guide}
        </ButtonLink>
      </PageHead>
      <section aria-labelledby="benefits" className="border-t border-line bg-surface">
        <div className="page section">
          <h2 id="benefits">{h.benefitsTitle}</h2>
          <ul className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {h.benefits.map(({ title, text }) => (
              <li key={title}>
                <h3 className="text-heading">{title}</h3>
                <p className="mt-2 max-w-lg text-secondary">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="needs" className="border-t border-line">
        <div className="page section">
          <h2 id="needs" className="mb-10">
            {h.needsTitle}
          </h2>
          <Facts items={h.needs} />
        </div>
      </section>
      <section aria-labelledby="steps" className="border-t border-line">
        <div className="page section grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="steps">{h.stepsTitle}</h2>
            <ol className="mt-10 space-y-8">
              {h.steps.map(({ title, text }, i) => (
                <li key={title} className="grid grid-cols-[3rem_minmax(0,1fr)]">
                  <span aria-hidden className="type-display text-heading text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p className="mt-1 text-secondary">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <Terminal label={h.commands} lines={INSTALL_COMMANDS} />
            <p className="mt-4 text-small text-secondary">{h.stepsNote}</p>
            <h3 className="mt-10">{h.methodsTitle}</h3>
            {h.methods.map(({ title, text }, i) => (
              <div key={title} className="mt-4 border-t border-line pt-4">
                <h4 className="type-heading text-sub">{title}</h4>
                <p className="mt-1 text-secondary">{text}</p>
                <ArrowLink href={docsLink(locale, i ? "coolify" : "compose")}>{h.methodLinks[i]}</ArrowLink>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section aria-labelledby="data" className="border-t border-line">
        <div className="page section">
          <h2 id="data" className="mb-10">
            {h.dataTitle}
          </h2>
          <Facts items={h.data} />
        </div>
      </section>
      <section aria-labelledby="backup" className="bg-ink text-background">
        <div className="page section">
          <h2 id="backup">{h.backupTitle}</h2>
          <p className="mt-4 max-w-2xl text-lead">{h.backupText}</p>
          <a
            href={docsLink(locale, "backups")}
            className="mt-6 inline-flex min-h-11 items-center type-button text-action underline decoration-2 underline-offset-6"
          >
            {h.backupLink}
          </a>
        </div>
      </section>
      <section aria-labelledby="docs">
        <div className="page section">
          <h2 id="docs">{h.docsTitle}</h2>
          <p className="mt-3 text-lead text-secondary">{h.docsText}</p>
          <ul className="mt-8 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(h.docs) as (keyof typeof h.docs)[]).map((id) => (
              <li key={id} className="border-t border-line py-2">
                <ArrowLink href={docsLink(locale, id)}>{h.docs[id]}</ArrowLink>
              </li>
            ))}
          </ul>
          <ButtonLink href={docsLink(locale)} className="mt-8 max-w-full wrap-anywhere hyphens-auto">
            <BookOpen aria-hidden className="size-5" />
            {m.home.docsLink}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
