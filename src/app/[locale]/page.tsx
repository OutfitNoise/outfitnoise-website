import { BookOpen } from "lucide-react";
import { ThemeChoices } from "@/components/themes/theme-choices";
import { DiscordCard } from "@/components/sections/discord-card";
import { Terminal } from "@/components/sections/terminal";
import { Piece, Shot, ThemeFollowingShot } from "@/components/showcase/pictures";
import { Showcase } from "@/components/showcase/showcase";
import { ButtonLink } from "@/components/ui/button";
import { GithubMark } from "@/components/ui/github-mark";
import { JsonLd } from "@/components/ui/json-ld";
import { ArrowLink } from "@/components/ui/links";
import { INSTALL_COMMANDS } from "@/config/commands";
import { PAGES } from "@/config/pages";
import { docsLink, LINKS } from "@/config/site";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("home");

export default async function HomePage() {
  const { locale, messages: m } = await getPage();
  const to = (page: keyof typeof PAGES) => `/${locale}${PAGES[page]}`;
  return (
    <>
      <JsonLd page="home" />
      <section className="relative">
        {/* The ground that the clothes lie on in the app. Here it reaches the edge of the window. */}
        <div aria-hidden className="absolute inset-y-0 right-0 hidden w-[42%] bg-tile lg:block" />
        <div className="relative page grid lg:min-h-[calc(100svh-var(--header))] lg:grid-cols-[58fr_42fr] lg:items-center">
          <div className="py-12 md:py-16 lg:pr-8">
            <h1 className="text-hero hyphens-none">
              {m.home.lines.map((line) => (
                <span key={line} className="block text-nowrap last:text-primary">
                  {line}{" "}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-xl text-lead text-secondary lg:mt-8">{m.home.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink look="primary" size="tall" href={to("selfHosting")}>
                {m.home.primary}
              </ButtonLink>
              <ButtonLink size="tall" href={docsLink(locale)} className="max-w-full wrap-anywhere hyphens-auto">
                <BookOpen aria-hidden className="size-5" />
                {m.common.docs}
              </ButtonLink>
              <ButtonLink size="tall" href={LINKS.github}>
                <GithubMark className="size-5" />
                {m.common.github}
              </ButtonLink>
            </div>
          </div>
          <figure className="relative -mx-4 bg-tile px-4 py-10 text-on-tile md:-mx-8 lg:mx-0 lg:bg-transparent lg:px-0 lg:py-12 lg:pl-10">
            <Piece
              id="jacket"
              sizes="260px"
              className="drift absolute top-[4%] -left-6 w-40 -rotate-12 sm:left-[8%] sm:w-52 lg:-left-2 xl:left-2 xl:w-60"
            />
            <Piece
              id="sneaker"
              sizes="200px"
              className="drift absolute right-0 bottom-[14%] w-32 rotate-6 sm:right-[10%] sm:w-44 lg:right-0 xl:w-48"
            />
            <Piece id="beanie" sizes="130px" className="absolute top-[7%] right-3 w-20 rotate-12 sm:right-[14%] sm:w-28 lg:right-2" />
            <div className="relative mx-auto w-[min(60vw,17.5rem)] lg:w-[min(18rem,calc((100svh-14rem)*0.46))]">
              <ThemeFollowingShot first size="mobile" alt={m.shots.today} locale={locale} sizes="288px" className="shadow-lg" />
            </div>
            <figcaption className="relative mx-auto mt-5 max-w-72 text-center text-small">{m.home.caption}</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="inside" className="border-t border-line">
        <div className="page section">
          <h2 id="inside">{m.home.showcaseTitle}</h2>
          <p className="mt-3 mb-8 max-w-2xl text-lead text-secondary">{m.home.showcaseText}</p>
          <Showcase locale={locale} texts={m.showcase} shots={m.shots} pieces={m.pieces} />
        </div>
      </section>

      <section aria-labelledby="highlights" className="border-t border-line bg-surface">
        <div className="page section grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="highlights">{m.home.featuresTitle}</h2>
            <p className="mt-4 text-lead text-secondary">{m.home.featuresText}</p>
            <ArrowLink href={to("features")} className="mt-6">
              {m.home.featuresLink}
            </ArrowLink>
            <Shot id="closet" alt={m.shots.closet} locale={locale} sizes="(max-width: 1023px) 92vw, 520px" className="mt-8 max-lg:hidden" />
          </div>
          <ul className="border-t border-line-strong">
            {m.home.highlights.map(({ title, text }) => (
              <li key={title} className="border-b border-line-strong py-8 lg:py-11">
                <h3 className="text-heading">{title}</h3>
                <p className="mt-3 max-w-xl text-secondary">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="themes" className="border-t border-line">
        <div className="page section">
          <div className="mb-8 grid gap-4 md:mb-10 lg:grid-cols-2 lg:items-end">
            <h2 id="themes">{m.home.themesTitle}</h2>
            <p className="text-lead text-secondary">{m.home.themesText}</p>
          </div>
          <ThemeChoices texts={m.appearance} rail />
          <ArrowLink href={to("themes")} className="mt-8">
            {m.home.themesLink}
          </ArrowLink>
        </div>
      </section>

      <section aria-labelledby="hosting" className="border-t border-line">
        <div className="page section grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <h2 id="hosting">{m.home.hostTitle}</h2>
            <p className="mt-4 max-w-xl text-lead text-secondary">{m.home.hostText}</p>
            <ArrowLink href={to("selfHosting")} className="mt-6">
              {m.home.hostLink}
            </ArrowLink>
          </div>
          <Terminal label={m.features.command} lines={INSTALL_COMMANDS} />
        </div>
      </section>

      <section aria-labelledby="docs" className="border-t border-line bg-surface">
        <div className="page section grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <h2 id="docs">{m.home.docsTitle}</h2>
            <p className="mt-4 max-w-xl text-lead text-secondary">{m.home.docsText}</p>
            <ButtonLink look="primary" size="tall" href={docsLink(locale)} className="mt-8 max-w-full wrap-anywhere hyphens-auto">
              <BookOpen aria-hidden className="size-5" />
              {m.home.docsLink}
            </ButtonLink>
          </div>
          <ul className="grid content-start gap-x-8 sm:grid-cols-2">
            {(["installation", "wardrobe", "recommendations", "ai", "backups", "troubleshooting"] as const).map((id) => (
              <li key={id} className="border-t border-line-strong py-3">
                <ArrowLink href={docsLink(locale, id)}>{m.home.docs[id]}</ArrowLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="private" className="bg-ink text-background">
        <div className="page section">
          <h2 id="private" className="text-display">
            {m.home.privacyTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-lead">{m.home.privacyText}</p>
          <dl className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {m.home.privacy.map(({ title, text }) => (
              <div key={title} className="border-t border-current pt-4">
                <dt className="type-heading text-sub">{title}</dt>
                <dd className="mt-2 max-w-lg">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="community">
        <div className="page section grid gap-10 md:grid-cols-[3fr_2fr] md:items-center">
          <div>
            <h2 id="community">{m.home.communityTitle}</h2>
            <p className="mt-4 max-w-xl text-lead text-secondary">{m.home.communityText}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <ButtonLink href={LINKS.github}>
                <GithubMark className="size-5" />
                {m.common.github}
              </ButtonLink>
              <ArrowLink href={to("community")}>{m.home.communityLink}</ArrowLink>
            </div>
          </div>
          <DiscordCard texts={m.discord} heading="h3" />
        </div>
      </section>
    </>
  );
}
