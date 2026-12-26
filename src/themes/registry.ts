/** The themes of the app: the same names, modes, colours and fonts. How a theme looks stands in src/styles/themes/<id>.css. */
export const APPEARANCE_MODES = ["light", "dark", "system"] as const;
export type AppearanceMode = (typeof APPEARANCE_MODES)[number];

export const THEMES = {
  noise: {
    name: "NOISE",
    defaultMode: "dark",
    previewColors: { light: ["#f2f0eb", "#ffffff", "#0b0b0b", "#c9231a"], dark: ["#0b0b0b", "#141414", "#f2f0eb", "#ff3b30"] },
    fonts: { display: "Anton", heading: "Barlow Condensed", body: "Inter", navigation: "Barlow Condensed", metadata: "JetBrains Mono" },
  },
  blush: {
    name: "BLUSH",
    defaultMode: "light",
    previewColors: { light: ["#fff7fa", "#ffffff", "#402832", "#ba376b"], dark: ["#1c1218", "#30202a", "#fff2f7", "#ff99bf"] },
    fonts: { display: "Playfair Display", heading: "Playfair Display", body: "DM Sans", navigation: "DM Sans", metadata: "DM Sans" },
  },
  vogue: {
    name: "VOGUE",
    defaultMode: "light",
    previewColors: { light: ["#f8f6f2", "#ffffff", "#191816", "#715832"], dark: ["#141310", "#24211c", "#f8f4eb", "#d4b886"] },
    fonts: { display: "Cormorant Garamond", heading: "Cormorant Garamond", body: "Manrope", navigation: "Manrope", metadata: "Manrope" },
  },
  pure: {
    name: "PURE",
    defaultMode: "system",
    previewColors: { light: ["#f7f8fa", "#ffffff", "#171717", "#282828"], dark: ["#111214", "#1d2024", "#f5f6f8", "#f1f3f5"] },
    fonts: { display: "Manrope", heading: "Manrope", body: "Inter", navigation: "Inter", metadata: "Inter" },
  },
  earth: {
    name: "EARTH",
    defaultMode: "light",
    previewColors: { light: ["#f5f1e8", "#fffcf5", "#34382d", "#506348"], dark: ["#171b15", "#282e22", "#f3eedf", "#a6bb91"] },
    fonts: { display: "Fraunces", heading: "Fraunces", body: "Nunito Sans", navigation: "Nunito Sans", metadata: "Nunito Sans" },
  },
  chrome: {
    name: "CHROME",
    defaultMode: "dark",
    previewColors: { light: ["#f3f2fc", "#ffffff", "#18172b", "#6343bd"], dark: ["#101019", "#1b1b2b", "#f1f1ff", "#b6a0ff"] },
    fonts: { display: "Space Grotesk", heading: "Space Grotesk", body: "Sora", navigation: "Sora", metadata: "JetBrains Mono" },
  },
} as const satisfies Record<
  string,
  {
    name: string;
    defaultMode: AppearanceMode;
    /** Background, surface, text, accent. */ previewColors: Record<"light" | "dark", readonly [string, string, string, string]>;
    fonts: Record<"display" | "heading" | "body" | "navigation" | "metadata", string>;
  }
>;
export type ThemeId = keyof typeof THEMES;
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];
export type Appearance = { theme: ThemeId; mode: AppearanceMode };
export const DEFAULT_APPEARANCE: Appearance = { theme: "noise", mode: "dark" };
/** The name in the local storage of the browser. */
export const THEME_KEY = "outfitnoise-theme";

export const writeAppearance = ({ theme, mode }: Appearance) => `${theme}.${mode}`;
/** Only what exists gets through. */
export function readAppearance(text: unknown): Appearance | null {
  if (typeof text !== "string") return null;
  const [theme = "", mode = "", ...more] = text.split(".");
  if (more.length || !Object.hasOwn(THEMES, theme) || !APPEARANCE_MODES.includes(mode as AppearanceMode)) return null;
  return { theme: theme as ThemeId, mode: mode as AppearanceMode };
}

/** Files with Latin letters. Latin Extended loads only when a text needs it, see src/styles/themes/fonts.css. */
const FONT_FILES: Record<string, readonly string[]> = {
  Anton: ["anton-latin"],
  "Barlow Condensed": ["barlow-condensed-600-latin", "barlow-condensed-700-latin"],
  Inter: ["inter-latin"],
  "JetBrains Mono": ["jetbrains-mono-latin"],
  "Playfair Display": ["playfair-display-latin"],
  "DM Sans": ["dm-sans-latin"],
  "Cormorant Garamond": ["cormorant-garamond-latin"],
  Manrope: ["manrope-latin"],
  Fraunces: ["fraunces-latin"],
  "Nunito Sans": ["nunito-sans-latin"],
  "Space Grotesk": ["space-grotesk-latin"],
  Sora: ["sora-latin"],
  "Exo 2": ["exo-2-latin"],
};
export const fontsOf = (theme: ThemeId): string[] =>
  [...new Set(["Exo 2", ...Object.values(THEMES[theme].fonts)])]
    .flatMap((family) => FONT_FILES[family] ?? [])
    .map((file) => `/fonts/v1/${file}.woff2`);

/** Runs in <head> before the first paint: puts on the saved theme and asks for its fonts. So nothing flashes, although the pages are static files. */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,f=${JSON.stringify(Object.fromEntries(THEME_IDS.map((id) => [id, fontsOf(id)])))};try{var p=(localStorage.getItem("${THEME_KEY}")||"").split(".");if(p.length===2&&Object.hasOwn(f,p[0])&&/^(${APPEARANCE_MODES.join("|")})$/.test(p[1])){d.dataset.theme=p[0];d.dataset.mode=p[1]}}catch(e){}f[d.dataset.theme].forEach(function(u){var l=document.createElement("link");l.rel="preload";l.as="font";l.type="font/woff2";l.crossOrigin="anonymous";l.href=u;document.head.appendChild(l)})})()`;
