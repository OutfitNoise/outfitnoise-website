import Image from "next/image";
import { PageHead } from "@/components/sections/page-head";
import { JsonLd } from "@/components/ui/json-ld";
import { ThemeFollowingShot } from "@/components/showcase/pictures";
import { ModeChoices, ThemeChoices } from "@/components/themes/theme-choices";
import { ThemeCompare } from "@/components/themes/theme-compare";
import { WearButton } from "@/components/themes/wear-button";
import { SHOT_SIZE, themeShotFile } from "@/config/shots";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/metadata";
import { THEME_IDS, THEMES } from "@/themes/registry";

export const generateMetadata = () => pageMetadata("themes");

const FAMILY = { display: "type-display", heading: "type-heading", body: "font-body", metadata: "font-metadata" } as const;

export default async function ThemesPage() {
  const { locale, t, messages: m } = await getPage();
  const texts = m.themesPage;
  return (
    <>
      <JsonLd page="themes" />
      <PageHead title={texts.title} lead={texts.lead} />
      <section aria-labelledby="choose" className="page pb-16 md:pb-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="choose">{texts.choose}</h2>
          <ModeChoices texts={m.appearance} />
        </div>
        <ThemeChoices texts={m.appearance} rail />
        <div className="relative mt-12 md:mt-16 md:pr-[12%]">
          <ThemeFollowingShot
            size="desktop"
            alt={m.shots.today}
            locale={locale}
            sizes="(max-width: 1439px) 82vw, 1100px"
            className="shadow-lg max-md:hidden"
          />
          <div className="mx-auto w-64 max-w-full md:absolute md:right-0 md:-bottom-8 md:w-[22%]">
            <ThemeFollowingShot
              size="mobile"
              alt={m.shots.today}
              locale={locale}
              sizes="(max-width: 767px) 256px, 22vw"
              className="shadow-lg"
            />
          </div>
        </div>
      </section>

      <h2 className="page border-t border-line pt-14 pb-8 md:pt-20 md:pb-12">{texts.detailsTitle}</h2>
      {THEME_IDS.map((id, i) => {
        const { name, defaultMode, fonts, previewColors } = THEMES[id];
        const shown = defaultMode === "dark" ? "dark" : "light";
        const values = { theme: name, mode: m.appearance.modes[shown] };
        return (
          <section
            key={id}
            id={id}
            data-theme={id}
            data-mode={shown}
            data-band={id}
            aria-labelledby={`${id}-name`}
            className="border-t border-line-strong"
          >
            <div className="page section grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
              <div className={cn(i % 2 && "lg:order-2")}>
                <h3 id={`${id}-name`} translate="no" className="ornament type-display text-display">
                  {name}
                </h3>
                <p className="mt-4 type-heading text-sub">{m.appearance.themes[id].subtitle}</p>
                <p className="mt-2 max-w-md text-lead text-secondary">{m.appearance.themes[id].text}</p>
                <p className="mt-3 meta text-muted">{t("themesPage.madeFor", { mode: m.appearance.modes[defaultMode] })}</p>
                <div className="mt-6">
                  <WearButton theme={id} label={t("themesPage.apply", { theme: name })} />
                </div>
                <h4 className="mt-10 meta text-muted">{texts.fonts}</h4>
                <dl className="mt-2 border-t border-line">
                  {(Object.keys(FAMILY) as (keyof typeof FAMILY)[]).map((role) => (
                    <div key={role} className="flex flex-wrap items-baseline gap-x-3 border-b border-line py-3">
                      <dt className="w-36 text-small text-secondary">{texts.roles[role]}</dt>
                      <dd translate="no" className={cn("min-w-0 flex-1 basis-32 text-sub", FAMILY[role])}>
                        {fonts[role]}
                      </dd>
                    </div>
                  ))}
                </dl>
                {(["light", "dark"] as const).map((mode) => (
                  <div key={mode} className="mt-6">
                    <h4 className="meta text-muted">{t("themesPage.palette", { mode: m.appearance.modes[mode] })}</h4>
                    <ul className="mt-2 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-4">
                      {previewColors[mode].map((color, c) => (
                        <li key={texts.swatches[c]}>
                          <span aria-hidden className="block h-14 rounded-badge border border-line-strong" style={{ background: color }} />
                          <span className="mt-1 block text-small">{texts.swatches[c]}</span>
                          <span className="block font-metadata text-meta text-secondary">{color}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="relative self-center pb-10 sm:pr-10">
                <Image
                  src={themeShotFile(locale, id, shown, "desktop")}
                  alt={t("themesPage.shotDesktop", values)}
                  {...SHOT_SIZE.desktop}
                  sizes="(max-width: 1023px) 88vw, 620px"
                  quality={85}
                  className="h-auto w-full rounded-image border border-line-strong shadow-lg"
                />
                <Image
                  src={themeShotFile(locale, id, shown === "dark" ? "light" : "dark", "mobile")}
                  alt={t("themesPage.shotMobile", { theme: name, mode: m.appearance.modes[shown === "dark" ? "light" : "dark"] })}
                  {...SHOT_SIZE.mobile}
                  sizes="(max-width: 1023px) 40vw, 230px"
                  quality={85}
                  className="relative mt-[-18%] ml-auto h-auto w-[38%] rounded-image border border-line-strong shadow-lg sm:-mr-10"
                />
              </div>
            </div>
          </section>
        );
      })}

      <section aria-labelledby="compare" className="border-t border-line-strong">
        <div className="page section">
          <h2 id="compare">{texts.compareTitle}</h2>
          <p className="mt-3 mb-8 max-w-2xl text-lead text-secondary">{texts.compareText}</p>
          <ThemeCompare
            texts={{ compareMode: texts.compareMode, sentence: texts.sentence }}
            appearance={m.appearance}
            demo={{
              title: m.showcase.demo.title,
              weather: m.showcase.demo.weather,
              other: m.showcase.demo.other,
              wear: m.showcase.demo.wear,
            }}
          />
        </div>
      </section>
    </>
  );
}
