"use client";
import { LoaderCircle } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { CATEGORIES, FIELDS, HONEYPOT, LIMITS, type ContactField, type ContactResult, type FieldError } from "@/lib/contact/shared";

type Texts = Messages["contact"]["form"];
type Problem = keyof Texts["errors"];

export function ContactForm({ locale, texts }: { locale: Locale; texts: Texts }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [fields, setFields] = useState<Partial<Record<ContactField, FieldError>>>({});
  const [problem, setProblem] = useState<Problem | null>(null);
  // State arrives only with the next render. This stops the second of two quick clicks.
  const busy = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const fail = (code: Problem, errors: typeof fields = {}) => {
      setState("idle");
      setProblem(code);
      setFields(errors);
      const first = FIELDS.find((name) => errors[name]);
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus();
    };
    setState("sending");
    setProblem(null);
    setFields({});
    try {
      const { contactSchema, fieldErrors } = await import("@/lib/contact/schema");
      const checked = contactSchema.safeParse(data);
      if (!checked.success) return fail("invalid", fieldErrors(checked.error));
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...checked.data, [HONEYPOT]: data[HONEYPOT], locale }),
      });
      const result = (await response.json().catch(() => ({ ok: false, code: "failed" }))) as ContactResult;
      if (result.ok) setState("sent");
      else fail(result.code, result.fields);
    } catch {
      fail("offline");
    } finally {
      busy.current = false;
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="animate-appear border-t-4 border-ok pt-6">
        <h2>{texts.sentTitle}</h2>
        <p className="mt-3 text-lead text-secondary">{texts.sentText}</p>
        <Button className="mt-6" onClick={() => setState("idle")}>
          {texts.again}
        </Button>
      </div>
    );

  const sending = state === "sending";
  const field = (name: ContactField) => ({ id: name, name, label: texts[name], error: fields[name] && texts.fields[fields[name]] });
  return (
    <form onSubmit={submit} noValidate aria-label={texts.title} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Input {...field("name")} required autoComplete="name" maxLength={LIMITS.name} />
        <Input
          {...field("email")}
          type="email"
          inputMode="email"
          required
          autoComplete="email"
          maxLength={LIMITS.email}
          hint={texts.emailHint}
        />
      </div>
      <Select {...field("category")} defaultValue="general">
        {CATEGORIES.map((id) => (
          <option key={id} value={id}>
            {texts.categories[id]}
          </option>
        ))}
      </Select>
      <Input {...field("subject")} required maxLength={LIMITS.subject} />
      <Textarea {...field("message")} required maxLength={LIMITS.message} />
      <div aria-hidden className="absolute -left-[200vw] size-px overflow-hidden">
        <label>
          {texts.honeypot}
          <input name={HONEYPOT} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div role="alert">{problem && <p className="border-l-4 border-error py-1 pl-4 text-error">{texts.errors[problem]}</p>}</div>
      <Button type="submit" look="primary" size="tall" aria-disabled={sending} className="aria-disabled:opacity-60 max-sm:w-full">
        {sending && <LoaderCircle aria-hidden className="size-5 motion-safe:animate-[spin_1s_linear_infinite]" />}
        {sending ? texts.sending : texts.send}
      </Button>
    </form>
  );
}
