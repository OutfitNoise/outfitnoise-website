import Image from "next/image";
import type { ReactNode } from "react";
import { PageHead } from "@/components/sections/page-head";
import { JsonLd } from "@/components/ui/json-ld";
import { Terminal } from "@/components/sections/terminal";
import { Piece, Shot, ThemeFollowingShot } from "@/components/showcase/pictures";
import { ThemeChoices } from "@/components/themes/theme-choices";
import { ButtonLink } from "@/components/ui/button";
import { ArrowLink } from "@/components/ui/links";
import { INSTALL_COMMANDS } from "@/config/commands";
import { PAGES } from "@/config/pages";
import { docsLink } from "@/config/site";
import { SHOT_SIZE, shotFile, type ShotId } from "@/config/shots";
import type { Messages } from "@/i18n/messages";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("features");

type FeatureId = keyof Messages["features"]["items"];
const GROUPS: Record<keyof Messages["features"]["groups"], FeatureId[]> = {
  closet: ["wardrobe", "recognition", "scan", "accessories", "laundry"],
  ai: ["suggestions", "week", "trip", "events", "recreate", "rating", "aware"],
  you: ["profile", "onboarding", "themes", "languages"],
  system: ["providers", "invites", "selfHosting"],
};
const SHOTS: Partial<Record<FeatureId, ShotId>> = {
  wardrobe: "closet",
  recognition: "item",
  scan: "scan",
  accessories: "accessories",
  laundry: "laundry",
  week: "week",
  trip: "trip",
  events: "events",
  recreate: "recreate",
  rating: "rating",
  aware: "noise-ai",
  profile: "style-dna",
  onboarding: "setup",
  themes: "appearance",
  providers: "ai-settings",
  invites: "invitations",
};
const SIZES = "(max-width: 1023px) 92vw, 820px";

export default async function FeaturesPage() {
  const { locale, messages: m } = await getPage();
  /** What stands in the place of the usual screenshot, or below it. */
  const special: Partial<Record<FeatureId, ReactNode>> = {
    suggestions: (
      <>
        <ThemeFollowingShot size="desktop" alt={m.shots.today} locale={locale} sizes={SIZES} className="max-md:hidden" />
        <ThemeFollowingShot
          size="mobile"
          alt={m.shots.today}
          locale={locale}
          sizes="92vw"
          className="aspect-4/5 object-cover object-top md:hidden"
        />
      </>
    ),
    accessories: (
      <div aria-hidden className="mt-3 flex items-center justify-around rounded-image bg-tile p-6">
        <Piece id="beanie" sizes="140px" className="w-1/4 max-w-36" />
        <Piece id="necklace" sizes="110px" className="w-1/5 max-w-28" />
      </div>
    ),
    languages: (
      <div className="grid grid-cols-2 gap-3">
        {(["en", "de"] as const).map((l) => (
          <div key={l}>
            <Image
              src={shotFile(l, "style-dna", "mobile")}
              alt={m.shots["style-dna"]}
              {...SHOT_SIZE.mobile}
              sizes="(max-width: 1023px) 46vw, 400px"
              quality={85}
              className="aspect-square h-auto w-full rounded-image border border-line-strong object-cover object-top"
            />
          </div>
        ))}
      </div>
    ),
    themes: (
      <div className="mt-6">
        <ThemeChoices texts={m.appearance} />
      </div>
    ),
    selfHosting: <Terminal label={m.features.command} lines={INSTALL_COMMANDS} />,
  };
  return (
    <>
      <JsonLd page="features" />
      <PageHead title={m.features.title} lead={m.features.lead}>
        <nav aria-label={m.features.contents} className="mt-8 flex flex-wrap gap-2">
          {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((group) => (
            <ButtonLink key={group} size="small" href={`#${group}`}>
              {m.features.groups[group]}
            </ButtonLink>
          ))}
        </nav>
      </PageHead>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((group) => (
        <section key={group} id={group} aria-labelledby={`${group}-title`} className="border-t border-line-strong even:bg-surface">
          <div className="page py-14 md:py-20">
            <h2 id={`${group}-title`}>{m.features.groups[group]}</h2>
            <div className="mt-10 space-y-16 md:mt-14 md:space-y-24">
              {GROUPS[group].map((id, i) => {
                const { title, text, example } = m.features.items[id];
                const shot = SHOTS[id];
                return (
                  <article
                    key={id}
                    id={id}
                    className={cn(
                      "grid gap-6 *:min-w-0 lg:items-center lg:gap-14",
                      i % 2 ? "lg:grid-cols-[8fr_4fr]" : "lg:grid-cols-[4fr_8fr]",
                    )}
                  >
                    <div className={cn(i % 2 && "lg:order-2")}>
                      <h3 className="text-heading">{title}</h3>
                      <p className="mt-3 text-secondary">{text}</p>
                      <p className="mt-5 border-l-3 border-primary pl-4">
                        <span className="block meta text-muted">{m.common.example}</span>
                        {example}
                      </p>
                      {id === "selfHosting" && (
                        <ArrowLink href={`/${locale}${PAGES.selfHosting}`} className="mt-4">
                          {m.home.hostLink}
                        </ArrowLink>
                      )}
                      {id === "providers" && (
                        <ArrowLink href={docsLink(locale, "ai")} className="mt-4">
                          {m.hosting.docs.ai}
                        </ArrowLink>
                      )}
                    </div>
                    <div>
                      {shot && <Shot id={shot} alt={m.shots[shot]} locale={locale} sizes={SIZES} />}
                      {special[id]}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ))}
      <section className="border-t border-line-strong">
        <div className="page section">
          <h2>{m.features.end}</h2>
          <ButtonLink look="primary" size="tall" href={`/${locale}${PAGES.themes}`} className="mt-6">
            {m.home.themesLink}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
