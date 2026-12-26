import de from "../../messages/de.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import { expect, expectAccessible, test } from "../support/browser";

// One mail server for all, so its mood must not change under another test.
test.describe.configure({ mode: "default" });

test("wrong input is explained at the field", async ({ page }) => {
  await page.goto("/de/contact");
  const { form } = de.contact;
  await page.getByRole("button", { name: form.send }).click();
  await expect(page.getByRole("alert").filter({ hasText: form.errors.invalid })).toBeVisible();
  const name = page.getByLabel(form.name, { exact: true });
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription(form.fields.required);
  await page.getByLabel(form.email).fill("kein-at");
  await page.getByRole("button", { name: form.send }).click();
  await expect(page.getByLabel(form.email)).toHaveAccessibleDescription(new RegExp(form.fields.email.slice(0, 30)));
  await expectAccessible(page);
});

test("a message arrives, and a double click sends one", async ({ page, request }, info) => {
  const subject = `Test ${info.project.name}`;
  await page.goto("/en/contact");
  const { form } = en.contact;
  await page.getByLabel(form.name, { exact: true }).fill("Ada Example");
  await page.getByLabel(form.email).fill("ada@example.org");
  await page.getByLabel(form.category).selectOption("licensing");
  await page.getByLabel(form.subject).fill(subject);
  await page.getByLabel(form.message, { exact: true }).fill("Can I use it <b>here</b>?");
  await page.getByRole("button", { name: form.send }).dblclick();
  await expect(page.getByRole("status")).toContainText(form.sentTitle);
  const mails = ((await (await fetch("http://127.0.0.1:2526/messages")).json()) as { to: string[]; data: string }[]).filter((m) =>
    m.data.includes(subject),
  );
  expect(mails).toHaveLength(1);
  expect(mails[0]!.to).toEqual(["owner@example.org"]);
  expect(mails[0]!.data).toContain("ada@example.org");
  // The same data straight to the server, from another website
  const refused = await request.post("/api/contact", { headers: { Origin: "https://evil.example" }, data: {} });
  expect(refused.status()).toBe(403);
});

test("a failure keeps the text", async ({ page }) => {
  test.info().annotations.push({ type: "expected-error", description: "502" }, { type: "expected-error", description: "ERR_FAILED" });
  await page.goto("/en/contact");
  const { form } = en.contact;
  await page.getByLabel(form.name, { exact: true }).fill("Ada");
  await page.getByLabel(form.email).fill("ada@example.org");
  await page.getByLabel(form.subject).fill("Later");
  await page.getByLabel(form.message, { exact: true }).fill("This one will not arrive.");
  await page.route("**/api/contact", (route) => route.fulfill({ status: 502, json: { ok: false, code: "failed" } }));
  await page.getByRole("button", { name: form.send }).click();
  await expect(page.getByText(form.errors.failed)).toBeVisible();
  await expect(page.getByLabel(form.message, { exact: true })).toHaveValue("This one will not arrive.");
  await page.unroute("**/api/contact");
  await page.route("**/api/contact", (route) => route.abort());
  await page.getByRole("button", { name: form.send }).click();
  await expect(page.getByText(form.errors.offline)).toBeVisible();
});

test("without a mail server the page says so and points to GitHub", async ({ page }) => {
  await page.goto("http://localhost:3101/de/contact");
  await expect(page.getByRole("heading", { name: de.contact.offTitle })).toBeVisible();
  await expect(page.getByRole("form")).toHaveCount(0);
  await expect(page.getByRole("link", { name: de.contact.bug })).toBeVisible();
  const answer = await page.request.post("http://localhost:3101/api/contact", {
    headers: { Origin: "http://localhost:3101", "Sec-Fetch-Site": "same-origin" },
    data: {},
  });
  expect(answer.status()).toBe(503);
});
