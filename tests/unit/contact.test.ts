import nodemailer from "nodemailer";
import { describe, expect, it, vi } from "vitest";
import { limitConfig, mailConfig } from "@/lib/contact/config";
import { Duplicates, RateLimiter } from "@/lib/contact/limiter";
import { buildMail } from "@/lib/contact/mail";
import { contactSchema, fieldErrors } from "@/lib/contact/schema";

const valid = { name: "Ada Example", email: "ada@example.org", subject: "Hello", message: "A question about the app." };
const errorsOf = (change: object) => {
  const result = contactSchema.safeParse({ ...valid, ...change });
  return result.success ? {} : fieldErrors(result.error);
};

describe("contact fields", () => {
  it("accepts a message and uses the general topic when none is chosen", () => {
    expect(contactSchema.parse({ ...valid, name: "  Ada Example " })).toEqual({ ...valid, category: "general" });
  });
  it("names one problem per field", () => {
    expect(errorsOf({ name: " ", email: "ada@", subject: "x".repeat(151), message: "short", category: "root" })).toEqual({
      name: "required",
      email: "email",
      subject: "tooLong",
      message: "tooShort",
      category: "invalid",
    });
    expect(errorsOf({ name: undefined, message: "x".repeat(5001) })).toEqual({ name: "required", message: "tooLong" });
  });
  it.each(["\r\nBcc: victim@example.org", "\nX: y", "a\u2028b", "a\u0000b"])("refuses control characters in header fields: %j", (text) => {
    expect(errorsOf({ subject: `Hi${text}x` })).toEqual({ subject: "invalid" });
    expect(errorsOf({ name: `Hi${text}x` })).toEqual({ name: "invalid" });
    expect(errorsOf({ email: `ada${text}@example.org` })).toHaveProperty("email");
  });
  it("allows line breaks in the message", () => expect(errorsOf({ message: "first line\r\nsecond line" })).toEqual({}));
});

describe("mail", () => {
  const config = { from: "OUTFITNOISE <site@example.org>", to: "owner@example.org" };
  const render = async (change: object) => {
    const mail = buildMail(contactSchema.parse({ ...valid, ...change }), "de", config);
    const sent = await nodemailer.createTransport({ streamTransport: true, buffer: true, newline: "unix" }).sendMail(mail);
    return { mail, raw: sent.message.toString(), envelope: sent.envelope };
  };
  it("goes from the configured sender to the configured recipient, with the visitor only as Reply-To", async () => {
    const { raw, envelope } = await render({ category: "licensing" });
    expect(envelope).toEqual({ from: "site@example.org", to: ["owner@example.org"] });
    expect(raw).toMatch(/^Reply-To: "?Ada Example"? <ada@example\.org>$/m);
    expect(raw).toContain("text/plain");
    expect(raw).toContain("text/html");
  });
  it("keeps a name that looks like addresses inside the name", async () => {
    const { raw, envelope } = await render({ name: "x <evil@example.com>, y" });
    expect(envelope.to).toEqual(["owner@example.org"]);
    expect(raw.match(/^Reply-To:.*(?:\n[ \t].*)*/m)?.[0]).toMatch(/<ada@example\.org>$/);
  });
  it("escapes HTML and keeps the plain text as it was", async () => {
    const { mail } = await render({ message: `<img src=x onerror="alert(1)"> & 'more'` });
    expect(mail.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;more&#39;");
    expect(mail.html).not.toContain("<img");
    expect(mail.text).toContain(`<img src=x onerror="alert(1)">`);
  });
});

describe("configuration", () => {
  const env = { SMTP_HOST: "mail.example.org", SMTP_FROM: "Site <site@example.org>", CONTACT_RECIPIENT: "owner@example.org" };
  it("reads STARTTLS by default and TLS when asked", () => {
    expect(mailConfig(env)).toMatchObject({ host: "mail.example.org", port: 587, secure: false });
    expect(mailConfig({ ...env, SMTP_PORT: "465", SMTP_SECURE: "true", SMTP_USER: "u", SMTP_PASSWORD: "p" })).toMatchObject({
      port: 465,
      secure: true,
      auth: { user: "u", pass: "p" },
    });
  });
  it("turns the form off for missing or wrong values and never logs a value", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const change of [
      { SMTP_HOST: "" },
      { SMTP_FROM: "nobody" },
      { CONTACT_RECIPIENT: "a@example.org, b@example.org" },
      { SMTP_PORT: "x" },
      { SMTP_SECURE: "yes" },
      { SMTP_PASSWORD: "only-the-password" },
    ])
      expect(mailConfig({ ...env, ...change })).toBeNull();
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/only-the-password|example\.org/);
    warn.mockRestore();
  });
  it("never loses the limit because of a wrong number", () => {
    expect(limitConfig({})).toEqual({ max: 5, windowMs: 900_000 });
    expect(limitConfig({ CONTACT_RATE_LIMIT_MAX: "0" })).toEqual({ max: 5, windowMs: 900_000 });
    expect(limitConfig({ CONTACT_RATE_LIMIT_MAX: "2", CONTACT_RATE_LIMIT_WINDOW_SECONDS: "60" })).toEqual({ max: 2, windowMs: 60_000 });
  });
});

describe("limits", () => {
  it("counts per key and forgets after the window", () => {
    const limiter = new RateLimiter();
    expect([1, 2, 3].map((t) => limiter.take("a", 2, 100, t))).toEqual([true, true, false]);
    expect(limiter.take("b", 2, 100, 3)).toBe(true);
    expect(limiter.take("a", 2, 100, 101)).toBe(true);
    expect(limiter.take("a", 2, 100, 101)).toBe(false);
  });
  it("stays small when many addresses come", () => {
    const limiter = new RateLimiter(3);
    for (let i = 0; i < 50; i++) limiter.take(`k${i}`, 1, 1000, i);
    expect((limiter as unknown as { hits: Map<string, number[]> }).hits.size).toBeLessThanOrEqual(3);
  });
  it("sends the same message once, but again after a failure", async () => {
    const duplicates = new Duplicates(100);
    const send = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(undefined);
    await expect(duplicates.run("a", send, 1)).rejects.toThrow("down");
    expect(duplicates.find("a", 2)).toBeUndefined();
    await duplicates.run("a", send, 3);
    expect(duplicates.find("a", 50)).toBeDefined();
    expect(duplicates.find("a", 200)).toBeUndefined();
  });
});
