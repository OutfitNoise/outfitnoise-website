import { existsSync, statSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { PAGE_IDS } from "@/config/pages";
import { SITE_URL } from "@/config/site";
import { LOCALE_LIST } from "@/i18n/config";
import { MESSAGES } from "@/i18n/messages";
import { socialImage } from "@/lib/metadata";
import { pageGraph } from "@/lib/structured-data";

vi.mock("@/i18n/server", () => ({ getPage: vi.fn() }));
const file = (url: string) => `public${url.replace(SITE_URL, "")}`;

describe.each(LOCALE_LIST)("%s", (locale) => {
  const m = MESSAGES[locale];
  it("has a title and a description of its own on every page, short enough for a search result", () => {
    const metas = PAGE_IDS.map((id) => m.meta[id]);
    expect(new Set(metas.map((x) => x.title)).size).toBe(PAGE_IDS.length);
    expect(new Set(metas.map((x) => x.description)).size).toBe(PAGE_IDS.length);
    for (const id of PAGE_IDS) {
      const { title, description } = m.meta[id];
      expect((id === "home" ? title : `${title} | OUTFITNOISE`).length, title).toBeLessThanOrEqual(60);
      expect(description.length, description).toBeLessThanOrEqual(160);
    }
  });
  it.each(PAGE_IDS)("has a card for links to %s that every app can show", (id) => {
    const { url } = socialImage(id, locale, m);
    expect(existsSync(file(url)), url).toBe(true);
    expect(statSync(file(url)).size).toBeLessThan(300_000);
  });
  it.each(PAGE_IDS)("describes %s without a loose end", (id) => {
    const graph = pageGraph(id, locale, m)["@graph"] as { "@id": string }[];
    const known = new Set(graph.map((node) => node["@id"]));
    const text = JSON.stringify(graph);
    for (const [, reference] of text.matchAll(/\{"@id":"([^"]+)"\}/g)) expect(known, reference).toContain(reference);
    // Nobody has rated the app, so nothing may say so.
    expect(text).not.toMatch(/aggregateRating|reviewCount|"review"/);
  });
});

it("lists every page in every language with pictures that exist", () => {
  const entries = sitemap();
  expect(entries).toHaveLength(PAGE_IDS.length * LOCALE_LIST.length);
  const pictures = entries.flatMap((entry) => entry.images ?? []);
  expect(pictures.length).toBeGreaterThan(0);
  for (const url of pictures) expect(existsSync(file(url)), url).toBe(true);
});

it("tells assistants about every page", async () => {
  const text = await llms().text();
  for (const entry of sitemap().filter(({ url }) => url.startsWith(`${SITE_URL}/en`))) expect(text).toContain(`(${entry.url})`);
  expect(text).not.toMatch(/undefined|\{\w+\}/);
});
