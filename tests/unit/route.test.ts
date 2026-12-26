import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { startSmtpSink } from "../support/smtp-sink";

let sink: Awaited<ReturnType<typeof startSmtpSink>>;
let POST: (request: Request) => Promise<Response>;
const valid = {
  name: "Ada",
  email: "ada@example.org",
  category: "general",
  subject: "Hello",
  message: "A question about the app.",
  locale: "en",
};

beforeAll(async () => {
  sink = await startSmtpSink();
});
afterAll(() => sink.close());
beforeEach(async () => {
  vi.unstubAllEnvs();
  sink.messages.length = 0;
  sink.state.reject = false;
  const env = {
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(sink.port),
    SMTP_FROM: "site@example.org",
    CONTACT_RECIPIENT: "owner@example.org",
    CONTACT_RATE_LIMIT_MAX: "2",
  };
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  vi.resetModules(); // counters start at zero
  ({ POST } = await import("@/app/api/contact/route"));
});

const send = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:3000", Host: "localhost:3000", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const answer = async (response: Response) => [response.status, ((await response.json()) as { code?: string }).code ?? "ok"];

it("sends one mail", async () => {
  expect(await answer(await send(valid))).toEqual([200, "ok"]);
  expect(sink.messages).toHaveLength(1);
  expect(sink.messages[0]).toMatchObject({ from: "site@example.org", to: ["owner@example.org"] });
});
it("ignores recipients that a visitor adds", async () => {
  await send({ ...valid, to: "x@example.com", CONTACT_RECIPIENT: "x@example.com" });
  expect(sink.messages[0]?.to).toEqual(["owner@example.org"]);
});
it("refuses other websites and requests without an origin", async () => {
  expect(await answer(await send(valid, { Origin: "https://evil.example" }))).toEqual([403, "forbidden"]);
  expect(await answer(await send(valid, { Origin: "null" }))).toEqual([403, "forbidden"]);
  expect(await answer(await send(valid, { "Sec-Fetch-Site": "cross-site" }))).toEqual([403, "forbidden"]);
  expect(await answer(await send(valid, { "Content-Type": "text/plain" }))).toEqual([403, "forbidden"]);
  expect(sink.messages).toHaveLength(0);
});
it("answers a filled honeypot like a success and sends nothing", async () => {
  expect(await answer(await send({ ...valid, website: "https://spam.example" }))).toEqual([200, "ok"]);
  expect(sink.messages).toHaveLength(0);
});
it("checks on the server too", async () => {
  const response = await send({ ...valid, email: "nope" });
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ ok: false, code: "invalid", fields: { email: "email" } });
  expect(await answer(await send("{"))).toEqual([400, "invalid"]);
  expect(await answer(await send("null"))).toEqual([400, "invalid"]);
});
it("stops at the size limit, also without Content-Length", async () => {
  expect(await answer(await send({ ...valid, message: "x".repeat(40_000) }))).toEqual([413, "tooLarge"]);
});
it("sends a repeated message once and limits different ones, whatever address the visitor claims", async () => {
  await Promise.all([send(valid), send(valid)]);
  expect(sink.messages).toHaveLength(1);
  expect(await answer(await send({ ...valid, subject: "Two" }, { "X-Forwarded-For": "1.1.1.1, 9.9.9.9" }))).toEqual([200, "ok"]);
  expect(await answer(await send({ ...valid, subject: "Three" }, { "X-Forwarded-For": "2.2.2.2, 9.9.9.9" }))).toEqual([200, "ok"]);
  const limited = await send({ ...valid, subject: "Four" }, { "X-Forwarded-For": "3.3.3.3, 9.9.9.9" });
  expect(limited.headers.get("Retry-After")).toBe("900");
  expect(await answer(limited)).toEqual([429, "rateLimited"]);
});
it("reports a refusing mail server without details, and lets the visitor try again", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  sink.state.reject = true;
  expect(await answer(await send(valid))).toEqual([502, "failed"]);
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/ada@|question/);
  sink.state.reject = false;
  expect(await answer(await send(valid))).toEqual([200, "ok"]);
  log.mockRestore();
});
it("says so when no mail server is configured", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubEnv("SMTP_HOST", "");
  expect(await answer(await send(valid))).toEqual([503, "unavailable"]);
});
it("sends a password only over an encrypted connection", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubEnv("SMTP_USER", "user");
  vi.stubEnv("SMTP_PASSWORD", "secret");
  expect(await answer(await send(valid))).toEqual([502, "failed"]); // the test server offers no STARTTLS
  expect(sink.messages).toHaveLength(0);
});
