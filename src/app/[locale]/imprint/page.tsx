import { JsonLd } from "@/components/ui/json-ld";
import { OwnerField, OwnerNotice } from "@/components/sections/owner-field";
import { legalComplete } from "@/config/owner";
import { getPage } from "@/i18n/server";
import { pageMetadata } from "@/lib/metadata";

export const generateMetadata = () => pageMetadata("imprint", legalComplete ? {} : { robots: { index: false } });

export default async function ImprintPage() {
  const { messages: m } = await getPage();
  return (
    <div className="page py-12 md:py-20">
      <JsonLd page="imprint" />
      <div className="max-w-3xl">
        <h1 className="mb-10">{m.legal.imprintTitle}</h1>
        <OwnerNotice />
        <h2 className="type-heading text-heading">{m.legal.imprintWho}</h2>
        <dl className="mt-3 mb-12 border-t border-line-strong">
          {(["name", "street", "city", "country", "vatId"] as const).map((field) => (
            <OwnerField key={field} field={field} />
          ))}
        </dl>
        <h2 className="type-heading text-heading">{m.legal.imprintContact}</h2>
        <dl className="mt-3 mb-12 border-t border-line-strong">
          <OwnerField field="email" />
          <OwnerField field="phone" />
        </dl>
        <h2 className="type-heading text-heading">{m.legal.imprintProject}</h2>
        <p className="mt-3 text-secondary">{m.legal.imprintProjectText}</p>
      </div>
    </div>
  );
}
