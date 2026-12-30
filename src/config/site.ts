import { z } from "zod";
import type { Locale } from "@/i18n/config";

const address = (fallback: string) =>
  z
    .string()
    .optional()
    .transform((value) => (value?.trim() || fallback).replace(/\/+$/, ""))
    .pipe(z.url({ protocol: /^https?$/ }));

/** Public addresses. They are part of the build, so a change needs a new build. */
export const publicConfig = z.object({
  siteUrl: address("http://localhost:3000"),
  githubUrl: address("https://github.com/OutfitNoise/OUTFITNOISE"),
  docsUrl: address("https://docs.outfitnoise.app"),
});
const site = publicConfig.parse({
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL,
  docsUrl: process.env.NEXT_PUBLIC_DOCUMENTATION_URL,
});

export const SITE_URL = site.siteUrl;
export const GITHUB_URL = site.githubUrl;
const issue = (template: string) => `${GITHUB_URL}/issues/new?template=${template}.yml`;
const root = (file: string) => `${GITHUB_URL}/blob/main/${file}`;

/** The addresses outside this website, except the documentation. */
export const LINKS = {
  github: GITHUB_URL,
  organization: GITHUB_URL.replace(/\/[^/]+$/, ""),
  issues: `${GITHUB_URL}/issues`,
  releases: `${GITHUB_URL}/releases`,
  roadmap: "https://github.com/orgs/OutfitNoise/projects/1",
  bug: issue("bug-report"),
  idea: issue("feature-request"),
  docsIssue: `${GITHUB_URL.replace(/\/[^/]+$/, "")}/outfitnoise-docs/issues/new`,
  contributing: root("CONTRIBUTING.md"),
  license: root("LICENSE"),
  /** This invitation has no end date. */ discord: "https://discord.gg/TGqtqbKYub",
  conduct: root("CODE_OF_CONDUCT.md"),
  security: root("SECURITY.md"),
} as const;

/** Pages of the documentation. A page has the same path in every language. */
const DOCS = {
  docs: "",
  installation: "/getting-started/quick-start",
  firstSetup: "/getting-started/first-setup",
  wardrobe: "/wardrobe/overview",
  recommendations: "/outfits/recommendations",
  compose: "/installation/docker-compose",
  coolify: "/installation/coolify",
  reverseProxy: "/installation/reverse-proxy",
  updates: "/maintenance/updates",
  environment: "/configuration/environment-variables",
  ai: "/ai/connect",
  chatgpt: "/ai/chatgpt-plan",
  encryption: "/security/encryption",
  users: "/administration/invitations",
  backups: "/maintenance/backup",
  dataProtection: "/security/data-protection",
  troubleshooting: "/troubleshooting",
  themes: "/developer/design-system",
  translations: "/developer/internationalization",
} as const;
export const docsLink = (locale: Locale, page: keyof typeof DOCS = "docs") => `${site.docsUrl}/${locale}${DOCS[page]}`;
