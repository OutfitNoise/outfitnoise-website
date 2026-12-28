import { connection } from "next/server";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHead } from "@/components/sections/page-head";
import { JsonLd } from "@/components/ui/json-ld";
import { ArrowLink } from "@/components/ui/links";
import { PAGES } from "@/config/pages";
import { LINKS } from "@/config/site";
import { getPage } from "@/i18n/server";
import { mailConfig } from "@/lib/contact/config";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  // The mail server is known only when the website runs, not when it is built.
  await connection();
  const available = mailConfig() !== null;
  const { locale, messages: m } = await getPage();
  const c = m.contact;
  return (
    <>
      <JsonLd page="contact" />
      <PageHead title={c.title} lead={c.lead} />
      <div className="page grid gap-14 pb-20 md:pb-28 lg:grid-cols-[7fr_4fr] lg:gap-24">
        <div>
          {available ? (
            <>
              <ContactForm locale={locale} texts={c.form} />
              <p className="mt-8 text-small text-secondary">
                {c.privacyText}{" "}
                <a href={`/${locale}${PAGES.privacy}`} className="link">
                  {c.privacyLink}
                </a>
              </p>
            </>
          ) : (
            <div className="border-t-4 border-warn pt-6">
              <h2 className="type-heading text-heading">{c.offTitle}</h2>
              <p className="mt-3 text-lead text-secondary">{c.offText}</p>
            </div>
          )}
        </div>
        <aside aria-labelledby="github" className="border-t border-line-strong pt-6 max-lg:order-first">
          <h2 id="github" className="type-heading text-heading">
            {c.githubTitle}
          </h2>
          <p className="mt-2 mb-3 text-secondary">{c.githubText}</p>
          <ul>
            {(["bug", "idea", "security"] as const).map((id) => (
              <li key={id}>
                <ArrowLink href={LINKS[id]}>{c[id]}</ArrowLink>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
