import { Check, X } from "lucide-react";
import { DiscordCard } from "@/components/sections/discord-card";
import { PageHead } from "@/components/sections/page-head";
import { JsonLd } from "@/components/ui/json-ld";
import { ArrowLink } from "@/components/ui/links";
import { PAGES } from "@/config/pages";
import { docsLink, LINKS } from "@/config/site";
import type { Messages } from "@/i18n/messages";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("community");

const WAYS = [
  "github",
  "bug",
  "roadmap",
  "idea",
  "contributing",
  "translations",
  "docsIssue",
  "themes",
] as const satisfies readonly (keyof Messages["community"]["ways"])[];

export default async function CommunityPage() {
  const { locale, messages: m } = await getPage();
  const c = m.community;
  return (
    <>
      <JsonLd page="community" />
      <PageHead title={c.title} lead={c.lead} />
      <div className="page pb-14 md:pb-20">
        <DiscordCard texts={m.discord} heading="h2" />
      </div>
      <section aria-labelledby="ways" className="border-t border-line">
        <div className="page section">
          <h2 id="ways">{c.waysTitle}</h2>
          <ul className="mt-10 border-t border-line-strong">
            {WAYS.map((id) => (
              <li key={id} className="grid gap-2 border-b border-line py-6 md:grid-cols-[4fr_5fr_3fr] md:items-baseline md:gap-8">
                <h3>{c.ways[id].title}</h3>
                <p className="text-secondary">{c.ways[id].text}</p>
                <ArrowLink
                  href={id === "translations" || id === "themes" ? docsLink(locale, id) : LINKS[id]}
                  className="md:justify-self-end"
                >
                  {c.ways[id].link}
                </ArrowLink>
              </li>
            ))}
          </ul>
          <ArrowLink href={LINKS.conduct} className="mt-6">
            {c.conduct}
          </ArrowLink>
        </div>
      </section>
      <section aria-labelledby="philosophy" className="bg-ink text-background">
        <div className="page section">
          <h2 id="philosophy" className="type-heading text-sub">
            {c.philosophyTitle}
          </h2>
          <ul className="mt-8 max-w-5xl space-y-6 type-display text-title">
            {c.philosophy.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="license">
        <div className="page section">
          <h2 id="license" className="max-w-[20ch]">
            {c.licenseTitle}
          </h2>
          <p className="mt-4 max-w-3xl text-lead text-secondary">{c.licenseText}</p>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {(["allowed", "denied"] as const).map((kind) => {
              const Icon = kind === "allowed" ? Check : X;
              return (
                <div key={kind}>
                  <h3>{c[`${kind}Title`]}</h3>
                  <ul className="mt-3 border-t border-line-strong">
                    {c[kind].map((text) => (
                      <li key={text} className="flex gap-3 border-b border-line py-3">
                        <Icon
                          aria-hidden
                          className={kind === "allowed" ? "mt-0.5 size-5 shrink-0 text-ok" : "mt-0.5 size-5 shrink-0 text-error"}
                        />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="mt-8 max-w-3xl text-secondary">{c.licenseNote}</p>
          <div className="mt-4 flex flex-wrap gap-x-8">
            <ArrowLink href={LINKS.license}>{c.licenseLink}</ArrowLink>
            <ArrowLink href={`/${locale}${PAGES.contact}`}>{c.licenseContact}</ArrowLink>
          </div>
        </div>
      </section>
    </>
  );
}
