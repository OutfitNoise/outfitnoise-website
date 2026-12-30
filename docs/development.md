# Development

## Start

You need Node.js 24 and pnpm. The version of pnpm stands in `package.json`; `corepack enable` installs it.

```sh
pnpm install
pnpm dev          # http://localhost:3000
```

To try the contact form, copy `.env.example` to `.env.local` and enter a mail server for tests.

| Command                            | What it does                                                                                                       |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                         | Development server                                                                                                 |
| `pnpm build`, `pnpm start`         | Production build and server, port from `PORT` or 3000                                                              |
| `pnpm typecheck`, `pnpm lint`      | TypeScript and ESLint                                                                                              |
| `pnpm format`, `pnpm format:check` | Prettier                                                                                                           |
| `pnpm test`                        | Unit tests with Vitest                                                                                             |
| `pnpm test:e2e`                    | Browser tests against the finished build. Run `pnpm build` first, and once `pnpm exec playwright install chromium` |
| `pnpm check:i18n`                  | Every language has every text                                                                                      |
| `pnpm check:env`                   | Code, `.env.example` and `docs/configuration.md` name the same variables                                           |
| `pnpm social-images`               | Draws the cards for links in `public/social` again                                                                 |

## Structure

| Folder                     | Content                                                                    |
| -------------------------- | -------------------------------------------------------------------------- |
| `src/app/[locale]`         | Pages. All are static files, except the contact page and unknown addresses |
| `src/app/api`              | `contact` sends mail, `health` answers `{"status":"ok"}`                   |
| `src/components`           | `ui` basic parts, `layout`, `sections`, `themes`, `showcase`, `forms`      |
| `src/config`               | Links, pages, owner, list of screenshots                                   |
| `src/themes`, `src/styles` | Registry, switch and style sheets of the themes                            |
| `src/lib/contact`          | Rules, configuration, limits and mail of the contact form                  |
| `messages`                 | One file per language                                                      |
| `tests`                    | `unit`, `e2e`, and `support` with a mail server that sends nothing         |

Server Components are the normal case. A client component gets only the texts that it shows.

## Texts and languages

Every visible text is in `messages/en.json` and `messages/de.json`, also alternative texts, labels, errors and metadata. English is the source, and its keys are the type of all others. ESLint refuses texts in components. The name OUTFITNOISE is never translated.

The language is the first part of the address. The switch leads to the same page. `src/proxy.ts` sends addresses without a language to the language of the browser, or to English.

To add a language:

1. Add it to `LOCALES` in `src/i18n/config.ts`.
2. Copy `messages/en.json`, translate it and add it in `src/i18n/messages.ts`.
3. Add its screenshots in `public/screenshots/<language>`.
4. Run `pnpm check:i18n`, `pnpm test` and `pnpm social-images`.

## Search engines and links

- `meta` in the messages holds the title (at most 60 characters with the name), the description (at most 160) and the texts of the cards for links. `tests/unit/seo.test.ts` checks the lengths.
- `src/lib/metadata.ts` builds the metadata of a page, `src/lib/structured-data.ts` the structured data. Both say only what a visitor can also read. Never add ratings, numbers or prices that do not exist.
- Six pages have a card of their own in `public/social/<language>`. The others use the one of the home page. Run `pnpm social-images` after a change. Other apps keep a card for a while, so a new picture appears late in old messages.
- `/sitemap.xml` lists all pages with their languages and screenshots. `/llms.txt` is the website in short for AI assistants.

## Themes

The style sheets in `src/styles/themes`, the fonts, the logo, the cut-out clothes and the screenshots are **copies from the app**. The screenshots show version 0.10.0, the AI settings version 0.12.0. The website never reads the repository of the app.

- `<html data-theme data-mode>` is the whole switch. Everything visible follows from the tokens, so a component never asks for a theme. Use classes such as `bg-surface`, `text-ink`, `rounded-card` and `type-display`, never a fixed colour or corner.
- A small script in `<head>` puts on the saved theme before the first paint. The server always sends NOISE in dark.
- Pictures with `data-shot-theme` are in the page once per theme and mode. CSS shows the right one, and the browser loads only that one.

To take over a change of the app, copy the files again and compare:

| Here                                          | In the app                                                            |
| --------------------------------------------- | --------------------------------------------------------------------- |
| `src/styles/themes/*.css`                     | `themes/base.css`, `themes/fonts.css`, `themes/<id>/theme.css`        |
| `src/themes/registry.ts`                      | `themes/<id>/config.ts`                                               |
| `public/fonts/v1`, `public/branding/mark.svg` | `public/fonts/v1`, `OUTFITNOISE.svg`                                  |
| `public/screenshots/<language>`               | `docs/assets/screenshots/<language>`, `docs/assets/themes/<language>` |

`accessories`, `ai-settings` and `invitations` in `public/screenshots` were taken from the same app version only for this website. After new screenshots, run `node scripts/social-images.mjs`, because the cards for links show them too. All clothes, people and answers of the AI in the pictures are invented.

`pnpm test` checks that colours, fonts and screenshots fit to the registry.

## Tests

The browser tests start the production build twice: on port 3100 with a mail server for tests, and on port 3101 without one. They open every page in both languages, on a desktop and on a phone, and check accessibility with axe, the width, links, console errors and requests to other servers. All six themes are tested in light and dark.

GitHub Actions (`.github/workflows/ci.yml`) runs validation and tests, then the build, then the browser tests. **Quality gate** is the only check that a branch rule needs. It fails when a job failed or was skipped.
