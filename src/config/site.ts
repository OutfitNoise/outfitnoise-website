import { z } from "zod";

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
  docsUrl: address("https://github.com/OutfitNoise/OUTFITNOISE/blob/main/docs"),
});
const site = publicConfig.parse({
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL,
  docsUrl: process.env.NEXT_PUBLIC_DOCUMENTATION_URL,
});

export const SITE_URL = site.siteUrl;
export const GITHUB_URL = site.githubUrl;
const issue = (template: string) => `${GITHUB_URL}/issues/new?template=${template}.yml`;
const docs = (page: string) => `${site.docsUrl}/${page}.md`;
const root = (file: string) => `${GITHUB_URL}/blob/main/${file}`;

/** Every address outside this website. All of them exist in the repository of the app, except Discord. */
export const LINKS = {
  github: GITHUB_URL,
  organization: GITHUB_URL.replace(/\/[^/]+$/, ""),
  issues: `${GITHUB_URL}/issues`,
  releases: `${GITHUB_URL}/releases`,
  bug: issue("bug-report"),
  idea: issue("feature-request"),
  docsIssue: issue("documentation"),
  contributing: root("CONTRIBUTING.md"),
  license: root("LICENSE"),
  /** This invitation has no end date. */ discord: "https://discord.gg/TGqtqbKYub",
  conduct: root("CODE_OF_CONDUCT.md"),
  security: root("SECURITY.md"),
  docs: docs("README"),
  installation: docs("getting-started/installation"),
  firstSetup: docs("getting-started/first-setup"),
  compose: docs("deployment/docker-compose"),
  coolify: docs("deployment/coolify"),
  reverseProxy: docs("deployment/reverse-proxy"),
  updates: docs("deployment/updates"),
  environment: docs("configuration/environment-variables"),
  ai: docs("configuration/ai-providers"),
  encryption: docs("configuration/encryption"),
  users: docs("administration/users"),
  backups: docs("administration/backups"),
  dataProtection: docs("security/data-protection"),
  themes: docs("design/themes"),
  translations: docs("development/internationalization"),
  localDevelopment: docs("development/local-development"),
  testPlan: docs("development/test-plan"),
} as const;
export type LinkId = keyof typeof LINKS;
