# OUTFITNOISE-Website

[English](README.md) | **Deutsch**

Die öffentliche Website von [OUTFITNOISE](https://github.com/OutfitNoise/OUTFITNOISE), einem digitalen Kleiderschrank für den eigenen Server. Die Website stellt die App vor, zeigt ihre sechs Themes live und erklärt das Self-Hosting.

📖 Die Anleitungen für die App stehen auf **[docs.outfitnoise.app](https://docs.outfitnoise.app/de)**, aus dem Repository [outfitnoise-docs](https://github.com/OutfitNoise/outfitnoise-docs).

Das ist ein eigenes Projekt. Es braucht weder die App noch deren Datenbank und enthält keine Geheimnisse daraus. Die App läuft mit Docker. Diese Website ist ein normaler Next.js-Server, den [Coolify](https://coolify.io) mit [Railpack](https://railpack.com) baut. Eine Docker-Konfiguration gibt es hier nicht.

## Technik

Next.js (App Router), React, TypeScript, Tailwind CSS, Radix UI im Stil von shadcn/ui, Lucide, Motion, use-intl, Zod und Nodemailer. Vitest und Playwright für Tests. pnpm als Paketmanager.

Es gibt keine Datenbank, keine Anmeldung, kein Tracking und keine Anfragen an andere Firmen.

## Starten

Du brauchst Node.js 24 und pnpm (`corepack enable`).

```sh
pnpm install
pnpm dev
```

Öffne http://localhost:3000. Alle Skripte stehen in [docs/development.md](docs/development.md) (Englisch).

## Testen

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:i18n && pnpm check:env
pnpm test
pnpm exec playwright install chromium   # einmalig
pnpm build && pnpm test:e2e
```

Kein Test verschickt eine echte E-Mail.

## Konfigurieren

Kopiere `.env.example` nach `.env.local`. Für die lokale Arbeit sind alle Werte freiwillig. Ohne Mailserver sagt das Kontaktformular, dass es nicht verfügbar ist. [docs/configuration.md](docs/configuration.md) erklärt jede Variable (Englisch).

**Bevor die Website öffentlich wird**, prüfe `src/config/owner.ts`. Fehlt ein Wert, zeigen Impressum und Datenschutzerklärung deutliche Lücken.

## Bereitstellen

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm start      # 0.0.0.0, Port aus PORT oder 3000
```

Railpack findet diese Befehle selbst. [docs/deployment.md](docs/deployment.md) beschreibt jeden Schritt in Coolify und wie du erst nach einem erfolgreichen CI-Lauf bereitstellst (Englisch).

## Lizenz

Copyright 2026 [panic-Patrick](https://github.com/panic-Patrick). Diese Website ist Open Source unter der [GNU Affero General Public License, Version 3](LICENSE) (`AGPL-3.0-only`), wie OUTFITNOISE selbst. Das gilt auch für Logo, Themes, Kleidungsbilder und Screenshots.

Die Schriften stehen unter der SIL Open Font License 1.1, die Texte liegen in `public/fonts/v1/licences`. Das Zeichen von GitHub gehört GitHub.
