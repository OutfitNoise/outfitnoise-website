import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { publicConfig } from "@/config/site";
import { fromAcceptLanguage, inLocale } from "@/i18n/config";
import { proxy } from "@/proxy";

it("chooses the language of the browser by weight", () => {
  expect(fromAcceptLanguage("de-AT,de;q=0.9,en;q=0.8")).toBe("de");
  expect(fromAcceptLanguage("fr,en;q=0.5,de;q=0.7")).toBe("de");
  expect(fromAcceptLanguage("de;q=0,en")).toBe("en");
  for (const other of [null, "", "fr", "*", ";;q=x", "constructor"]) expect(fromAcceptLanguage(other)).toBe("en");
});
it("keeps the page when the language changes", () => {
  expect(inLocale("/en/self-hosting", "de")).toBe("/de/self-hosting");
  expect(inLocale("/de", "en")).toBe("/en");
});
it("sends addresses without a language to one, and leaves the others alone", () => {
  const go = (path: string) => proxy(new NextRequest(`http://localhost:3000${path}`, { headers: { "accept-language": "de" } }));
  expect(go("/").headers.get("location")).toBe("http://localhost:3000/de");
  expect(go("/themes?x=1").headers.get("location")).toBe("http://localhost:3000/de/themes?x=1");
  expect(go("//evil.example/a").headers.get("location")).toMatch(/^http:\/\/localhost:3000\/de/);
  expect(go("/en/themes").headers.get("location")).toBeNull();
});
it("accepts only web addresses in the public configuration", () => {
  expect(publicConfig.parse({ siteUrl: "https://example.org/" }).siteUrl).toBe("https://example.org");
  expect(publicConfig.parse({ githubUrl: " " }).githubUrl).toBe("https://github.com/OutfitNoise/OUTFITNOISE");
  expect(publicConfig.safeParse({ siteUrl: "example.org" }).success).toBe(false);
  expect(publicConfig.safeParse({ docsUrl: "javascript:alert(1)" }).success).toBe(false);
});
