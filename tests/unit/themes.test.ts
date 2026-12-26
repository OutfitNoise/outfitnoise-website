import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shotFile, themeShotFile, type ShotId } from "@/config/shots";
import { LOCALE_LIST } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";
import { fontsOf, readAppearance, THEME_IDS, THEME_SCRIPT, THEMES } from "@/themes/registry";

const css = (id: string) => readFileSync(`src/styles/themes/${id}.css`, "utf8");

describe("saved theme", () => {
  it("reads only what exists", () => {
    expect(readAppearance("earth.system")).toEqual({ theme: "earth", mode: "system" });
    for (const bad of [null, "", "earth", "earth.blue", "toString.dark", "earth.dark.x", "neon.dark"])
      expect(readAppearance(bad)).toBeNull();
  });

  /** Runs the script of <head> with a small stand-in for the browser. */
  const start = (saved: string | null | Error) => {
    const root = { dataset: { theme: "noise", mode: "dark" } as Record<string, string> };
    const links: { href?: string }[] = [];
    const document = { documentElement: root, createElement: () => ({}), head: { appendChild: (l: { href?: string }) => links.push(l) } };
    const localStorage = {
      getItem: () => {
        if (saved instanceof Error) throw saved;
        return saved;
      },
    };
    new Function("document", "localStorage", THEME_SCRIPT)(document, localStorage);
    return { ...root.dataset, fonts: links.map((l) => l.href) };
  };
  it("is on before the first paint, with its own fonts", () => {
    expect(start("vogue.light")).toEqual({ theme: "vogue", mode: "light", fonts: fontsOf("vogue") });
  });
  it("falls back to NOISE for nonsense, for nothing and without storage", () => {
    for (const saved of [null, "constructor.dark", "vogue.<b>", "a.b.c", new Error("blocked")])
      expect(start(saved)).toEqual({ theme: "noise", mode: "dark", fonts: fontsOf("noise") });
  });
});

describe.each(THEME_IDS)("theme %s", (id) => {
  it("shows colours that its style sheet really has", () => {
    const { light, dark } = THEMES[id].previewColors;
    expect(css(id)).toContain(`--background: light-dark(${light[0]}, ${dark[0]})`);
    for (const color of [...light, ...dark]) expect(css(id).toLowerCase()).toContain(color);
  });
  it("names fonts that its style sheet uses and that are on this server", () => {
    for (const family of Object.values(THEMES[id].fonts)) expect(css(id)).toContain(`"${family}"`);
    expect(fontsOf(id).length).toBeGreaterThan(1);
    for (const file of fontsOf(id)) expect(existsSync(`public${file}`), file).toBe(true);
  });
  it("has all its screenshots", () => {
    for (const locale of LOCALE_LIST)
      for (const mode of ["light", "dark"] as const)
        for (const size of ["desktop", "mobile"] as const) expect(existsSync(`public${themeShotFile(locale, id, mode, size)}`)).toBe(true);
  });
});

it("every described screen exists in every language and size", () => {
  for (const locale of LOCALE_LIST)
    for (const id of Object.keys(MESSAGES.en.shots) as ShotId[])
      for (const size of ["desktop", "mobile"] as const) expect(existsSync(`public${shotFile(locale, id, size)}`), id).toBe(true);
});
