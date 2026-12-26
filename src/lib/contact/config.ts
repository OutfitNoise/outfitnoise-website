import "server-only";
import { z } from "zod";

const text = z
  .string()
  .optional()
  .transform((v) => v?.trim() || undefined);
const flag = z
  .enum(["true", "false", ""])
  .optional()
  .transform((v) => v === "true");
const number = (fallback: number, min: number, max: number) =>
  z
    .string()
    .optional()
    .transform((v) => (v?.trim() ? Number(v) : fallback))
    .pipe(z.number().int().min(min).max(max));
/** "hello@example.org" or "OUTFITNOISE <hello@example.org>" */
const mailbox = z
  .string()
  .trim()
  .regex(/^[^\r\n]+$/)
  .refine((v) => z.email().safeParse(/<([^<>]+)>$/.exec(v)?.[1] ?? v).success);

const smtp = z
  .object({
    SMTP_HOST: z.string().trim().min(1),
    SMTP_PORT: number(587, 1, 65535),
    SMTP_SECURE: flag,
    SMTP_USER: text,
    SMTP_PASSWORD: text,
    SMTP_FROM: mailbox,
    CONTACT_RECIPIENT: z.string().trim().pipe(z.email()),
  })
  .refine((v) => Boolean(v.SMTP_USER) === Boolean(v.SMTP_PASSWORD), { path: ["SMTP_PASSWORD"] });
const limit = z.object({ CONTACT_RATE_LIMIT_MAX: number(5, 1, 1000), CONTACT_RATE_LIMIT_WINDOW_SECONDS: number(900, 1, 86400) });

export type MailConfig = { host: string; port: number; secure: boolean; auth?: { user: string; pass: string }; from: string; to: string };

let reported = "";
/** Read at runtime for each request. Null means: no contact form, everything else keeps working. */
export function mailConfig(env: Record<string, string | undefined> = process.env): MailConfig | null {
  const result = smtp.safeParse(env);
  if (!result.success) {
    // Names only, never values. Once, not for each visitor.
    const names = [...new Set(result.error.issues.map((i) => String(i.path[0])))].join(", ");
    if (reported !== names) console.warn(`Contact form is off. Missing or invalid: ${names}`);
    reported = names;
    return null;
  }
  const v = result.data;
  return {
    host: v.SMTP_HOST,
    port: v.SMTP_PORT,
    secure: v.SMTP_SECURE,
    ...(v.SMTP_USER && v.SMTP_PASSWORD ? { auth: { user: v.SMTP_USER, pass: v.SMTP_PASSWORD } } : {}),
    from: v.SMTP_FROM,
    to: v.CONTACT_RECIPIENT,
  };
}

/** A wrong number falls back to the default instead of taking the limit away. */
export function limitConfig(env: Record<string, string | undefined> = process.env) {
  const v = limit.safeParse(env).data ?? { CONTACT_RATE_LIMIT_MAX: 5, CONTACT_RATE_LIMIT_WINDOW_SECONDS: 900 };
  return { max: v.CONTACT_RATE_LIMIT_MAX, windowMs: v.CONTACT_RATE_LIMIT_WINDOW_SECONDS * 1000 };
}
