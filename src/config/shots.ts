import type { Locale } from "@/i18n/config";
import type { ThemeId } from "@/themes/registry";

/** Screenshots of the app with synthetic data, in public/screenshots. */
export type ShotId =
  | "today"
  | "week"
  | "trip"
  | "events"
  | "recreate"
  | "closet"
  | "laundry"
  | "item"
  | "rating"
  | "noise-ai"
  | "style-dna"
  | "setup"
  | "scan"
  | "appearance"
  | "outfits"
  | "accessories"
  | "ai-settings"
  | "invitations";
export type ShotSize = "desktop" | "mobile";
export const SHOT_SIZE = { desktop: { width: 1440, height: 1000 }, mobile: { width: 780, height: 1688 } } as const;
export const shotFile = (locale: Locale, id: ShotId, size: ShotSize) => `/screenshots/${locale}/${id}-${size}.webp`;
export const themeShotFile = (locale: Locale, theme: ThemeId, mode: "light" | "dark", size: ShotSize) =>
  `/screenshots/${locale}/themes/${theme}-${mode}-${size}.webp`;

/** Cut-out garments of the app. */
export const PIECES = {
  tee: { width: 384, height: 420 },
  cargo: { width: 312, height: 624 },
  sneaker: { width: 336, height: 252 },
  beanie: { width: 288, height: 252 },
  necklace: { width: 252, height: 312 },
  jacket: { width: 456, height: 456 },
} as const;
export type PieceId = keyof typeof PIECES;
