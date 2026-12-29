import Link from "next/link";
import { ThemeSwitcher } from "@/components/themes/theme-switcher";
import { buttonStyle } from "@/components/ui/button";
import { GithubMark } from "@/components/ui/github-mark";
import { MAIN_NAV, PAGES } from "@/config/pages";
import { docsLink, GITHUB_URL } from "@/config/site";
import { getPage } from "@/i18n/server";
import { cn } from "@/lib/cn";
import { BrandLogo } from "./brand-logo";
import { LanguageSwitch } from "./language-switch";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const { locale, messages: m } = await getPage();
  const items = [
    ...MAIN_NAV.map((id) => ({ href: `/${locale}${PAGES[id]}`, label: m.nav[id] })),
    { href: docsLink(locale), label: m.nav.docs },
  ];
  const github = { href: GITHUB_URL, label: m.common.github };
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background pt-safe">
      <div className="page flex h-(--header) items-center gap-2 xl:gap-4">
        {/* With large text on a phone there is only room for the mark. */}
        <div className="@container min-w-11 flex-1">
          <Link href={`/${locale}`} aria-label={m.common.homeLink} className="inline-flex min-h-11 min-w-11 items-center">
            <BrandLogo variant="horizontal" decorative className="text-[1.375rem] @max-[10rem]:hidden" />
            <BrandLogo variant="mark" decorative className="text-[1.375rem] @min-[10rem]:hidden" />
          </Link>
        </div>
        <nav aria-label={m.nav.main} className="hidden lg:flex">
          <NavLinks items={items} />
        </nav>
        <LanguageSwitch locale={locale} label={m.nav.language} className="hidden lg:flex" />
        <ThemeSwitcher texts={m.appearance} themesHref={`/${locale}${PAGES.themes}`} />
        <a href={GITHUB_URL} className={cn(buttonStyle({ size: "small" }), "hidden lg:inline-flex")}>
          <GithubMark className="size-5" />
          <span className="max-xl:sr-only">{m.common.github}</span>
        </a>
        <MobileMenu
          locale={locale}
          items={[{ href: `/${locale}`, label: m.nav.home }, ...items, { href: `/${locale}${PAGES.contact}`, label: m.nav.contact }]}
          texts={{ openMenu: m.nav.openMenu, closeMenu: m.nav.closeMenu, menu: m.nav.menu, main: m.nav.main, language: m.nav.language }}
          appearance={m.appearance}
          host={{ href: `/${locale}${PAGES.selfHosting}`, label: m.home.primary }}
          github={github}
        />
      </div>
    </header>
  );
}
