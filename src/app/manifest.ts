import type { MetadataRoute } from "next";
import { MESSAGES } from "@/i18n/messages";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { DEFAULT_APPEARANCE, THEMES } from "@/themes/registry";

export default function manifest(): MetadataRoute.Manifest {
  const background = THEMES[DEFAULT_APPEARANCE.theme].previewColors.dark[0];
  return {
    name: "OUTFITNOISE",
    short_name: "OUTFITNOISE",
    description: MESSAGES[DEFAULT_LOCALE].meta.home.description,
    start_url: "/",
    display: "browser",
    background_color: background,
    theme_color: background,
    icons: [
      { src: "/branding/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/branding/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/branding/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
