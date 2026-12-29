import { JsonLd } from "@/components/ui/json-ld";
import type { ReactNode } from "react";
import { Missing, OwnerField, OwnerNotice } from "@/components/sections/owner-field";
import { legalComplete, OWNER } from "@/config/owner";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { THEME_KEY } from "@/themes/registry";

export const generateMetadata = () => pageMetadata("privacy", legalComplete ? {} : { robots: { index: false } });

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-12 space-y-3">
    <h2 className="type-heading text-heading">{title}</h2>
    {children}
  </section>
);

export default async function PrivacyPage() {
  const { locale, messages: m } = await getPage();
  const p = m.privacy;
  const { name, kind, purpose, duration, kindValue, purposeValue, durationValue } = p.storageTable;
  return (
    <div className="page py-12 md:py-20">
      <JsonLd page="privacy" />
      <div className="max-w-3xl">
        <h1>{p.title}</h1>
        <p className="mt-6 mb-10 text-lead text-secondary">{p.lead}</p>
        <OwnerNotice />
        <Part title={p.controllerTitle}>
          <dl className="border-t border-line-strong">
            {(["name", "street", "city", "country", "email"] as const).map((field) => (
              <OwnerField key={field} field={field} />
            ))}
          </dl>
        </Part>
        <Part title={p.visitTitle}>
          <p>{p.visitText}</p>
          <p>{p.languageText}</p>
          <dl className="border-t border-line-strong">
            <OwnerField field="hosting" />
            <OwnerField field="logDays" />
          </dl>
        </Part>
        <Part title={p.contactTitle}>
          <p>{p.contactText}</p>
          <p>{p.contactLimit}</p>
        </Part>
        <Part title={p.storageTitle}>
          <p>{p.storageText}</p>
          <dl className="border-t border-line-strong">
            {[
              [name, THEME_KEY],
              [kind, kindValue],
              [purpose, purposeValue],
              [duration, durationValue],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[16rem_1fr]">
                <dt className="text-secondary">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Part>
        <Part title={p.docsTitle}>
          <p>{p.docsText}</p>
        </Part>
        <Part title={p.thirdTitle}>
          <p>{p.thirdText}</p>
        </Part>
        <Part title={p.rightsTitle}>
          {OWNER.legalNotes ? (
            OWNER.legalNotes[locale].split(/\n\s*\n/).map((text) => <p key={text}>{text}</p>)
          ) : (
            <p>
              <Missing text={m.legal.missing} field="legalNotes" />
            </p>
          )}
        </Part>
      </div>
    </div>
  );
}
