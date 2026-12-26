import { missingOwnerFields, OWNER, type Owner } from "@/config/owner";
import { getPage } from "@/i18n/server";

/** One detail about the owner, or a visible gap where it belongs. The values stand in src/config/owner.ts. */
export async function OwnerField({ field }: { field: Exclude<keyof Owner, "legalNotes"> }) {
  const { messages: m } = await getPage();
  const value = OWNER[field];
  const missing = (missingOwnerFields(OWNER) as string[]).includes(field);
  if (value === null && !missing) return null;
  return (
    <div className="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[16rem_1fr]">
      <dt className="text-secondary">{m.legal.fields[field]}</dt>
      <dd>{missing ? <Missing text={m.legal.missing} field={field} /> : value}</dd>
    </div>
  );
}
export const Missing = ({ text, field }: { text: string; field: string }) => (
  <span data-missing={field} className="inline-block border border-dashed border-warn px-2 text-warn">
    {text}
  </span>
);

export async function OwnerNotice() {
  const { messages: m } = await getPage();
  if (!missingOwnerFields(OWNER).length) return null;
  return (
    <div role="note" className="mb-12 border-l-4 border-warn bg-surface p-5">
      <p className="type-heading text-sub">{m.legal.missingTitle}</p>
      <p className="mt-1 text-secondary">{m.legal.missingText}</p>
    </div>
  );
}
