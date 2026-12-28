"use client";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { APPEARANCE_MODES, THEME_IDS, THEMES } from "@/themes/registry";
import { setAppearance, useAppearance } from "@/themes/store";

type Texts = Messages["appearance"];
const ICONS = { light: Sun, dark: Moon, system: Monitor };

/** The six themes as buttons, each in its own look. What you see is what you get: a theme comes on with the brightness it was made for. */
export function ThemeChoices({ texts, rail }: { texts: Texts; /** Tall labels that hang from a clothes rail. */ rail?: boolean }) {
  const { theme } = useAppearance();
  return (
    <div
      role="group"
      aria-label={texts.title}
      className={cn(
        "grid gap-3",
        rail
          ? "grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] border-t-4 border-ink sm:grid-cols-3 lg:grid-cols-6 lg:gap-4"
          : "grid-cols-2",
      )}
    >
      {THEME_IDS.map((id) => {
        const active = id === theme;
        return (
          <button
            key={id}
            type="button"
            data-theme={id}
            data-mode={THEMES[id].defaultMode}
            aria-pressed={active}
            onClick={() => setAppearance({ theme: id, mode: THEMES[id].defaultMode })}
            className={cn(
              "group relative flex flex-col items-start rounded-card border text-left outline-offset-3 transition-[translate,border-color]",
              active ? "border-primary ring-2 ring-primary" : "border-line-strong hover:border-ink",
              rail ? "mt-8 p-4 hover:-translate-y-1 max-lg:mt-6 lg:min-h-72 lg:p-5" : "p-3",
            )}
          >
            {rail && <span aria-hidden className="absolute bottom-full left-1/2 h-8 w-0.5 bg-(--border-strong) max-lg:h-6" />}
            <span className="flex w-full items-center justify-between gap-1">
              <span translate="no" className={cn("type-display", rail ? "text-heading" : "text-sub")}>
                {THEMES[id].name}
              </span>
              {active && <Check aria-hidden className="size-5 shrink-0 text-primary" />}
            </span>
            <span className={cn("text-small text-secondary", rail && "mt-1")}>{texts.themes[id].subtitle}</span>
            {rail && (
              <>
                <span aria-hidden className="mt-auto pt-6 type-display text-title leading-none max-lg:hidden">
                  Aa
                </span>
                <span
                  aria-hidden
                  className="mt-4 inline-flex min-h-9 items-center rounded-button bg-primary px-3 type-button text-small text-on-primary shadow-button"
                >
                  {texts.sample}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function ModeChoices({ texts, className }: { texts: Texts; className?: string }) {
  const { theme, mode } = useAppearance();
  return (
    <div role="group" aria-label={texts.mode} className={cn("flex flex-wrap gap-2", className)}>
      {APPEARANCE_MODES.map((m) => {
        const Icon = ICONS[m];
        return (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setAppearance({ theme, mode: m })}
            className="inline-flex min-h-11 items-center gap-2 rounded-button border border-control px-3 type-label text-small transition-colors hover:bg-hover aria-pressed:border-selected aria-pressed:bg-selected aria-pressed:text-on-selected"
          >
            <Icon aria-hidden className="size-4" />
            {texts.modes[m]}
          </button>
        );
      })}
    </div>
  );
}
