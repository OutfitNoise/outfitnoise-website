import { AxeBuilder } from "@axe-core/playwright";
import { test as base, expect, type Page } from "@playwright/test";
import type { ThemeId } from "../../src/themes/registry";

export { expect };
/** Every test fails for errors in the console and for requests to other servers. */
export const test = base.extend<{ quiet: void }>({
  quiet: [
    async ({ page, baseURL }, use, info) => {
      const problems: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error" || /hydrat/i.test(m.text())) problems.push(m.text());
      });
      page.on("pageerror", (e) => problems.push(e.message));
      page.on("request", (r) => {
        const { protocol, hostname } = new URL(r.url());
        if (protocol.startsWith("http") && hostname !== new URL(baseURL!).hostname) problems.push(`Request to ${hostname}`);
      });
      await use();
      const expected = info.annotations.filter((a) => a.type === "expected-error").map((a) => a.description!);
      expect(problems.filter((p) => !expected.some((e) => p.includes(e)))).toEqual([]);
    },
    { auto: true },
  ],
});

export const PATHS = ["", "/features", "/themes", "/self-hosting", "/community", "/faq", "/contact", "/imprint", "/privacy"];
export const wear = (page: Page, theme: ThemeId, mode: "light" | "dark" | "system") =>
  page.addInitScript((value) => {
    if (!sessionStorage.getItem("test-theme")) localStorage.setItem("outfitnoise-theme", value);
    sessionStorage.setItem("test-theme", "set");
  }, `${theme}.${mode}`);

export async function expectNoOverflow(page: Page) {
  // Until the font of the theme is there, the headline stands in a wider one.
  await page.waitForLoadState();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const wide = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const scrolls = document.documentElement.scrollWidth > width;
    const inOwnScroller = (e: Element | null): boolean =>
      !!e && e.tagName !== "MAIN" && (/auto|scroll/.test(getComputedStyle(e).overflowX) || inOwnScroller(e.parentElement));
    return (
      [...document.querySelectorAll("body *")]
        .filter((e) => e.getBoundingClientRect().right > width + 1)
        // <main> clips what is too wide, so the page does not scroll. Content that a reader needs must not be cut there.
        .filter(
          (e) =>
            scrolls ||
            (e.matches("main *:not(.sr-only)") && !e.closest('[aria-hidden=true], img[alt=""]') && !inOwnScroller(e.parentElement)),
        )
        .map((e) => `${e.tagName}.${e.className}`.slice(0, 90))
    );
  });
  expect(wide.slice(0, 5)).toEqual([]);
}
export async function expectAccessible(page: Page) {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => (a.effect?.getTiming().iterations === Infinity ? null : a.finished.catch(() => null)))),
  );
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(
    violations.map(
      (v) =>
        `${v.id}: ${v.nodes
          .slice(0, 3)
          .map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? ""}`)
          .join(" | ")}`,
    ),
  ).toEqual([]);
}
