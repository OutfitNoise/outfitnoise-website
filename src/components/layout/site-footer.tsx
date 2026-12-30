import Link from "next/link";
import { MAIN_NAV, PAGES } from "@/config/pages";
import { docsLink, LINKS } from "@/config/site";
import { getPage } from "@/i18n/server";
import { BrandLogo } from "./brand-logo";

export async function SiteFooter() {
  const { locale, messages: m } = await getPage();
  const inside = (id: keyof typeof PAGES) => ({ href: `/${locale}${PAGES[id]}`, label: m.nav[id] });
  const columns = [
    { title: m.footer.explore, links: MAIN_NAV.map(inside) },
    {
      title: m.footer.project,
      links: [
        { href: docsLink(locale), label: m.common.docs },
        { href: LINKS.github, label: "GitHub" },
        { href: LINKS.discord, label: "Discord" },
        { href: LINKS.releases, label: m.footer.releases },
        { href: LINKS.roadmap, label: m.footer.roadmap },
        { href: LINKS.issues, label: m.footer.issues },
        { href: LINKS.license, label: m.footer.license },
        { href: LINKS.security, label: m.footer.security },
      ],
    },
    { title: m.footer.legal, links: [inside("contact"), inside("imprint"), inside("privacy")] },
  ];
  return (
    <footer className="border-t border-line bg-surface pb-safe">
      <div className="page grid grid-cols-1 gap-12 py-14 lg:grid-cols-[1.4fr_2fr] lg:py-20">
        <div>
          <BrandLogo variant="stacked" className="text-[min(clamp(2.25rem,9vw,3.5rem),11.5vw)]" />
          <p className="mt-6 max-w-sm text-secondary">{m.footer.text}</p>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.5rem),1fr))] gap-8 sm:grid-cols-3">
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <p className="meta text-muted">{title}</p>
              <ul className="mt-2">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="text-small text-muted lg:col-span-2">{m.footer.note}</p>
      </div>
    </footer>
  );
}
