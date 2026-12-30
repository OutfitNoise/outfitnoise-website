import de from "../../messages/de.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import { docsLink, LINKS } from "../../src/config/site";
import { expect, expectAccessible, expectNoOverflow, PATHS, test } from "../support/browser";

const KEYS = ["home", "features", "themes", "selfHosting", "community", "faq", "contact", "imprint", "privacy"] as const;

test.use({ reducedMotion: "reduce" });

for (const [locale, messages] of Object.entries({ en, de }))
  for (const [i, path] of PATHS.entries())
    test(`/${locale}${path} is complete`, async ({ page }) => {
      expect((await page.goto(`/${locale}${path}`))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page).toHaveTitle(new RegExp(messages.meta[KEYS[i]!].title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      await expect(page.locator("h1")).toHaveCount(1);
      // Canonical address and both languages
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(new URL(canonical!).pathname).toBe(`/${locale}${path}`);
      for (const l of ["en", "de"])
        expect(new URL((await page.locator(`link[rel="alternate"][hreflang="${l}"]`).getAttribute("href"))!).pathname).toBe(`/${l}${path}`);
      // The card for a link, and structured data that search engines can read
      const card = await page.locator('meta[property="og:image"]').getAttribute("content");
      const picture = await page.request.get(new URL(card!).pathname);
      expect([picture.status(), picture.headers()["content-type"]]).toEqual([200, "image/jpeg"]);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index.*max-image-preview:large/);
      const [data, ...more] = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(more).toEqual([]);
      expect(JSON.parse(data!)["@graph"].map((node: { "@type": string }) => node["@type"])).toContain("Organization");
      // No key and no placeholder where a sentence belongs
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/\{\w+\}|\b(?:common|nav|home|faq|legal|contact)\.[a-z]\w+/);
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

for (const locale of ["en", "de"])
  test(`text at 200 % fits on every page of /${locale}`, async ({ page }, info) => {
    test.skip(info.project.name !== "mobile", "Only a phone gets too narrow");
    for (const path of PATHS) {
      await page.goto(`/${locale}${path}`);
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await test.step(path || "/", () => expectNoOverflow(page));
    }
  });

test("every link inside the website works", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "The links are the same on both sizes");
  const found = new Set<string>();
  for (const locale of ["en", "de"])
    for (const path of PATHS) {
      await page.goto(`/${locale}${path}`);
      for (const href of await page.locator("a[href]").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href))) found.add(href);
      for (const id of await page.locator('a[href^="#"]').evaluateAll((all) => all.map((a) => a.getAttribute("href")!)))
        await expect(page.locator(id)).toHaveCount(1);
    }
  const inside = [...found].filter((href) => href.startsWith("http://localhost"));
  expect(inside.length).toBeGreaterThan(PATHS.length * 2 - 1);
  for (const href of inside) expect((await request.get(href)).status(), href).toBe(200);
  // Every other address belongs to the project on GitHub or to the documentation in the language of the page, except the invitation to Discord and the roadmap of the organisation.
  expect(
    [...found].filter(
      (href) =>
        !["http://localhost", "https://github.com/OutfitNoise/", docsLink("en"), docsLink("de")].some((start) => href.startsWith(start)),
    ),
  ).toEqual([LINKS.discord, LINKS.roadmap]);
});

test("unknown addresses get a page in the right language", async ({ page }) => {
  test.info().annotations.push({ type: "expected-error", description: "404" });
  expect((await page.goto("/de/gibt-es-nicht"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(de.notFound.title);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
});

test("the start follows the language of the browser, also behind a proxy", async ({ request }) => {
  const go = (language: string, headers = {}) =>
    request.get("/themes", { maxRedirects: 0, headers: { "Accept-Language": language, ...headers } });
  const german = await go("de-DE,de;q=0.9");
  expect(german.status()).toBe(307);
  expect(german.headers().location).toMatch(/^(http:\/\/localhost:3100)?\/de\/themes$/);
  expect((await go("fr")).headers().location).toMatch(/\/en\/themes$/);
  const proxied = await go("de", { "X-Forwarded-Host": "www.example.org", "X-Forwarded-Proto": "https" });
  expect(proxied.headers().location).toMatch(/^(https:\/\/www\.example\.org)?\/de\/themes$/);
});

test("health, robots, sitemap, manifest and pictures for search and sharing", async ({ page, request }) => {
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(await health.json()).toEqual({ status: "ok" });
  expect(await (await request.get("/robots.txt")).text()).toContain("sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/de/self-hosting</loc>");
  expect(sitemap).toContain('hreflang="de"');
  for (const { src } of (await (await request.get("/manifest.webmanifest")).json()).icons)
    expect((await request.get(src)).status()).toBe(200);
  expect((await request.get("/favicon.ico")).status()).toBe(200);
  await page.goto("/de");
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect((await request.get(new URL(image!).pathname)).headers()["content-type"]).toBe("image/jpeg");
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/en")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-powered-by"]).toBeUndefined();
});
