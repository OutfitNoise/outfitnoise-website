import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ErrorTexts } from "@/components/layout/error-texts";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SITE_URL } from "@/config/site";
import { LOCALE_LIST, LOCALES } from "@/i18n/config";
import { getPage } from "@/i18n/server";
import { DEFAULT_APPEARANCE, THEME_SCRIPT, THEMES } from "@/themes/registry";
import "@/styles/globals.css";

export const generateStaticParams = () => LOCALE_LIST.map((locale) => ({ locale }));

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { template: "%s | OUTFITNOISE", default: "OUTFITNOISE" },
  applicationName: "OUTFITNOISE",
  icons: {
    icon: [
      { url: "/branding/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/branding/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/branding/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false, email: false, address: false },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: THEMES[DEFAULT_APPEARANCE.theme].previewColors.dark[0],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, messages: m } = await getPage();
  return (
    // The script below changes both attributes before React starts, so React must not compare them.
    <html
      lang={locale}
      dir={LOCALES[locale].dir}
      data-theme={DEFAULT_APPEARANCE.theme}
      data-mode={DEFAULT_APPEARANCE.mode}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#content"
          className="sr-only z-50 bg-primary px-4 py-3 text-on-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          {m.common.skip}
        </a>
        <SiteHeader />
        <main id="content" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
          <ErrorTexts value={m.error}>{children}</ErrorTexts>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
