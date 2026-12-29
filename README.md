# OUTFITNOISE website

**English** | [Deutsch](README.de.md)

The public website of [OUTFITNOISE](https://github.com/OutfitNoise/OUTFITNOISE), a digital wardrobe that people run on their own server. The website introduces the app, shows its six themes live and explains self-hosting.

📖 The guides for the app are at **[docs.outfitnoise.app](https://docs.outfitnoise.app/en)**, from the repository [outfitnoise-docs](https://github.com/OutfitNoise/outfitnoise-docs).

This is a separate project. It needs neither the app nor its database, and it contains no secrets of it. The app runs with Docker. This website is a normal Next.js server that [Coolify](https://coolify.io) builds with [Railpack](https://railpack.com). There is no Docker configuration here.

## Technology

Next.js (App Router), React, TypeScript, Tailwind CSS, Radix UI in the style of shadcn/ui, Lucide, Motion, use-intl, Zod and Nodemailer. Vitest and Playwright for tests. pnpm as package manager.

There is no database, no login, no tracking and no request to other companies.

## Start

You need Node.js 24 and pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000. All scripts are in [docs/development.md](docs/development.md).

## Test

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:i18n && pnpm check:env
pnpm test
pnpm exec playwright install chromium   # once
pnpm build && pnpm test:e2e
```

No test sends a real email.

## Configure

Copy `.env.example` to `.env.local`. All values are optional for local work. Without a mail server, the contact form says that it is not available. [docs/configuration.md](docs/configuration.md) explains every variable.

**Before the website goes public**, check `src/config/owner.ts`. Legal notice and privacy policy show clear gaps while a value is missing.

## Deploy

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start      # 0.0.0.0, port from PORT or 3000
```

Railpack finds these commands on its own. [docs/deployment.md](docs/deployment.md) describes each step in Coolify, and how to deploy only after a successful CI run.

## License

Copyright 2026 [panic-Patrick](https://github.com/panic-Patrick). This website is open source under the [GNU Affero General Public License, version 3](LICENSE) (`AGPL-3.0-only`), like OUTFITNOISE itself. This includes logo, themes, pictures of clothes and screenshots.

The fonts are under the SIL Open Font License 1.1, with the texts in `public/fonts/v1/licences`. The mark of GitHub belongs to GitHub.
