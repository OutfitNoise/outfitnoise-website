import { createHash, randomBytes } from "node:crypto";
import { SITE_URL } from "@/config/site";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { limitConfig, mailConfig } from "@/lib/contact/config";
import { Duplicates, RateLimiter } from "@/lib/contact/limiter";
import { sendMail } from "@/lib/contact/mail";
import { contactSchema, fieldErrors } from "@/lib/contact/schema";
import { HONEYPOT, type ContactResult } from "@/lib/contact/shared";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 5,000 characters can be 20,000 bytes, plus the other fields. */
const MAX_BYTES = 32 * 1024;
const limiter = new RateLimiter();
const duplicates = new Duplicates();
const salt = randomBytes(32);
const digest = (text: string) => createHash("sha256").update(salt).update(text).digest("base64");
const reply = (status: number, body: ContactResult, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** The proxy next to this server writes the last entry. Entries before it can come from the visitor, so they do not count. */
const visitor = (headers: Headers) => headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || headers.get("x-real-ip") || "unknown";

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  if (!origin) return false;
  try {
    const { host, origin: exact } = new URL(origin);
    return exact === new URL(SITE_URL).origin || host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Stops reading as soon as the limit is passed, whatever Content-Length says. */
async function readBody(request: Request): Promise<string | null> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return null;
  const parts: Uint8Array[] = [];
  let size = 0;
  const reader = request.body?.getReader();
  for (let part = await reader?.read(); part && !part.done; part = await reader!.read()) {
    size += part.value.byteLength;
    if (size > MAX_BYTES) {
      await reader!.cancel();
      return null;
    }
    parts.push(part.value);
  }
  return Buffer.concat(parts).toString("utf8");
}

export async function POST(request: Request): Promise<Response> {
  if (!sameOrigin(request) || !request.headers.get("content-type")?.startsWith("application/json"))
    return reply(403, { ok: false, code: "forbidden" });
  const config = mailConfig();
  if (!config) return reply(503, { ok: false, code: "unavailable" });

  const body = await readBody(request);
  if (body === null) return reply(413, { ok: false, code: "tooLarge" });
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return reply(400, { ok: false, code: "invalid" });
  }
  if (typeof data !== "object" || data === null) return reply(400, { ok: false, code: "invalid" });
  const input = data as Record<string, unknown>;
  // A program learns nothing from the answer.
  if (input[HONEYPOT]) return reply(200, { ok: true });
  const result = contactSchema.safeParse(input);
  if (!result.success) return reply(400, { ok: false, code: "invalid", fields: fieldErrors(result.error) });

  const who = digest(visitor(request.headers));
  const key = digest(who + JSON.stringify(result.data));
  try {
    const before = duplicates.find(key);
    if (before) await before;
    else {
      const { max, windowMs } = limitConfig();
      if (!limiter.take(who, max, windowMs))
        return reply(429, { ok: false, code: "rateLimited" }, { "Retry-After": String(Math.ceil(windowMs / 1000)) });
      await duplicates.run(key, () => sendMail(result.data, isLocale(input.locale) ? input.locale : DEFAULT_LOCALE, config));
    }
    return reply(200, { ok: true });
  } catch (error) {
    // Only the kind of the error. Its text can contain addresses.
    console.error(`Contact form: the mail server did not accept a message (${(error as { code?: string }).code ?? "unknown"})`);
    return reply(502, { ok: false, code: "failed" });
  }
}
