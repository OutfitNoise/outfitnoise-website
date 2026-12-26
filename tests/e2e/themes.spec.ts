import en from "../../messages/en.json" with { type: "json" };
import { THEME_IDS, THEMES } from "../../src/themes/registry";
import { expect, expectAccessible, expectNoOverflow, test, wear } from "../support/browser";

const html = "html";
const switcher = /^Theme: /;

for (const theme of THEME_IDS)
  for (const mode of ["light", "dark"] as const)
    test(`${theme} ${mode} is on from the first paint and readable`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await wear(page, theme, mode);
      await page.goto("/en", { waitUntil: "commit" });
      await expect(page.locator(html)).toHaveAttribute("data-theme", theme);
      const [light, dark] = [THEMES[theme].previewColors.light[0], THEMES[theme].previewColors.dark[0]];
      const wanted = (mode === "light" ? light : dark).match(/\w\w/g)!.map((h) => parseInt(h, 16));
      await expect(page.locator(html)).toHaveCSS("background-color", `rgb(${wanted.join(", ")})`);
      // The preview shows the app in the same theme, and only that one is loaded.
      const shot = page.locator("figure img[data-shot-theme]:visible");
      await expect(shot).toHaveCount(1);
      await expect(shot).toHaveAttribute("data-shot-theme", theme);
      await expect(shot).toHaveAttribute("data-shot-mode", mode);
      // The big headline fits in every font.
      expect(await page.locator("h1").evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
      await expectNoOverflow(page);
      await expectAccessible(page);
      await page.goto("/en/contact");
      await expectAccessible(page);
      await page.goto("/en/community");
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

test("the switcher changes the whole website at once and keeps the place", async ({ page }) => {
  await page.goto("/en/faq");
  await page.locator("#cost summary").click();
  await page.waitForTimeout(600); // the smooth scrolling of this click must be over
  const before = await page.evaluate(() => {
    (window as unknown as { kept: boolean }).kept = true; // gone after a reload
    return document.querySelector("#cost")!.getBoundingClientRect().top;
  });
  await page.getByRole("button", { name: switcher }).click();
  const popover = page.getByRole("dialog", { name: en.appearance.title });
  await popover.getByRole("button", { name: /^EARTH/ }).click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "earth");
  await expect(page.locator(html)).toHaveAttribute("data-mode", "light");
  await popover.getByRole("button", { name: en.appearance.modes.dark }).click();
  await expect(page.locator(html)).toHaveAttribute("data-mode", "dark");
  await expect(popover.getByRole("button", { name: /^EARTH/ })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /EARTH/ })).toBeFocused();
  // Other fonts have other line heights, so the browser keeps the text in its place, not the number of pixels.
  expect(Math.abs((await page.evaluate(() => document.querySelector("#cost")!.getBoundingClientRect().top)) - before)).toBeLessThan(40);
  expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
  await expect(page.locator("#cost")).toHaveAttribute("open", "");
  // Next page, other language, new load
  await page.getByRole("contentinfo").getByRole("link", { name: en.nav.features }).click();
  await expect(page).toHaveURL(/\/en\/features$/);
  await expect(page.locator(html)).toHaveAttribute("data-theme", "earth");
  await page.goto("/de");
  await expect(page.locator(html)).toHaveAttribute("data-theme", "earth");
  await expect(page.locator(html)).toHaveAttribute("data-mode", "dark");
});

test("another open tab follows", async ({ page, context }) => {
  await page.goto("/en/themes");
  const other = await context.newPage();
  await other.goto("/en/imprint");
  await page
    .locator("#choose ~ *, section")
    .getByRole("button", { name: /^CHROME/ })
    .first()
    .click();
  await expect(other.locator(html)).toHaveAttribute("data-theme", "chrome");
});

test("system follows the device", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await wear(page, "pure", "system");
  await page.goto("/en");
  const shot = page.locator("figure img[data-shot-theme]:visible");
  await expect(shot).toHaveAttribute("data-shot-mode", "light");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await expect(shot).toHaveAttribute("data-shot-mode", "dark");
  await expect(page.locator(html)).toHaveCSS("background-color", "rgb(17, 18, 20)");
});

test("the themes page shows all themes, wears one and compares both modes", async ({ page }) => {
  await page.goto("/en/themes");
  for (const id of THEME_IDS) await expect(page.locator(`[data-band="${id}"]`)).toHaveCount(1);
  const button = page.getByRole("button", { name: "Wear BLUSH" });
  await button.click();
  await expect(page.locator(html)).toHaveAttribute("data-theme", "blush");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  const compare = page.getByRole("group", { name: en.themesPage.compareMode });
  await compare.getByRole("button", { name: en.appearance.modes.dark }).click();
  await expect(page.locator('[data-compare="vogue"]')).toHaveCSS("background-color", "rgb(20, 19, 16)");
});
