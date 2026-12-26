import de from "../../messages/de.json" with { type: "json" };
import en from "../../messages/en.json" with { type: "json" };
import { expect, expectAccessible, expectNoOverflow, test } from "../support/browser";

const NAV = { features: "/features", themes: "/themes", selfHosting: "/self-hosting", community: "/community", faq: "/faq" } as const;

test("the main navigation leads to every page", async ({ page, isMobile }) => {
  await page.goto("/en");
  for (const [id, path] of Object.entries(NAV)) {
    if (isMobile) await page.getByRole("button", { name: en.nav.openMenu }).click();
    const link = page
      .getByRole("navigation", { name: en.nav.main })
      .getByRole("link", { name: en.nav[id as keyof typeof NAV], exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/en${path}$`));
    if (isMobile) await expect(page.getByRole("dialog")).toHaveCount(0);
    else await expect(link).toHaveAttribute("aria-current", "page");
  }
});

test("the menu of a phone offers pages, language and theme, and gives the focus back", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only phones have this menu");
  await page.goto("/en/themes");
  const open = page.getByRole("button", { name: en.nav.openMenu });
  await open.click();
  const menu = page.getByRole("dialog");
  await expectAccessible(page);
  await menu.getByRole("button", { name: /^VOGUE/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "vogue");
  await expect(menu.getByRole("link", { name: en.home.primary })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.click();
  await menu.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/themes$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "vogue");
});

test("the language changes on the same page", async ({ page, isMobile }) => {
  test.skip(isMobile, "On phones, the language is in the menu");
  await page.goto("/en/self-hosting");
  await page.getByRole("link", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(/\/de\/self-hosting$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(de.hosting.title);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
});

test("questions open with mouse and keyboard", async ({ page }) => {
  await page.goto("/de/faq");
  const answer = page.getByText(de.faq.items.free.answer);
  await expect(answer).toBeHidden();
  await page.getByText(de.faq.items.free.question).click();
  await expect(answer).toBeVisible();
  await page.locator("#host summary").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(de.faq.items.host.answer)).toBeVisible();
});

test("the showcase changes views and looks", async ({ page }) => {
  await page.goto("/en");
  const { demo, views } = en.showcase;
  await expect(page.getByText(demo.badge)).toBeVisible();
  await page.getByRole("button", { name: demo.other }).click();
  await expect(page.getByText(demo.names[1]!, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: demo.wear, exact: true }).click();
  await expect(page.getByText(demo.wornText)).toBeVisible();
  await page.getByRole("tab", { name: views.rating.label }).click();
  const picture = page.getByRole("tabpanel").getByRole("img", { name: en.shots.rating });
  await expect(picture).toBeVisible();
  await expect.poll(() => picture.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: views["noise-ai"].label })).toHaveAttribute("aria-selected", "true");
});

test("the keyboard reaches the content directly", async ({ page, isMobile }) => {
  test.skip(isMobile, "Needs a keyboard");
  await page.goto("/en");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: en.common.skip })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("nothing sticks out between phone and big screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "Sets its own sizes");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/de");
  for (const theme of ["noise", "blush", "vogue", "pure", "earth", "chrome"])
    for (const width of [320, 600, 768, 1023, 1024, 1280, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
      await page.evaluate(() => document.fonts.ready);
      await expectNoOverflow(page);
      // The header stays one line, and its parts do not lie on each other.
      const parts = await page
        .locator("header > div > :visible")
        .evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map(({ left, right }) => [left, right]));
      for (let i = 1; i < parts.length; i++) expect(parts[i]![0], `${theme} ${width}`).toBeGreaterThanOrEqual(parts[i - 1]![1]! - 1);
      expect(await page.locator("h1").evaluate((e) => e.scrollWidth - e.clientWidth), `${theme} ${width}`).toBeLessThanOrEqual(0);
    }
});
