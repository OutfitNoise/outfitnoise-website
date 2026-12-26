"use client";
import { useState } from "react";
import { Piece } from "@/components/showcase/pictures";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { THEME_IDS, THEMES } from "@/themes/registry";

type Props = {
  texts: Pick<Messages["themesPage"], "compareMode" | "sentence">;
  appearance: Messages["appearance"];
  demo: Pick<Messages["showcase"]["demo"], "title" | "weather" | "other" | "wear">;
};

/** The same content in every theme, so only the design differs. */
export function ThemeCompare({ texts, appearance, demo }: Props) {
  const [mode, setMode] = useState<"light" | "dark">("light");
  return (
    <>
      <div role="group" aria-label={texts.compareMode} className="mb-6 flex gap-2">
        {(["light", "dark"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className="min-h-11 rounded-button border border-control px-4 type-label text-small hover:bg-hover aria-pressed:border-selected aria-pressed:bg-selected aria-pressed:text-on-selected"
          >
            {appearance.modes[m]}
          </button>
        ))}
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {THEME_IDS.map((id) => (
          <li
            key={id}
            data-theme={id}
            data-mode={mode}
            data-compare={id}
            className="rounded-card border border-line-strong p-5 shadow-card"
          >
            <p translate="no" className="meta text-muted">
              {THEMES[id].name}
            </p>
            <h3 className="mt-1 type-display text-title">{demo.title}</h3>
            <p className="text-small text-secondary">{demo.weather}</p>
            <div className="mt-4 flex aspect-4/3 items-center justify-center gap-[6%] rounded-image bg-tile">
              <Piece id="jacket" sizes="180px" className="w-[42%]" />
              <Piece id="cargo" sizes="110px" className="w-[27%]" />
            </div>
            <p className="mt-4">{texts.sentence}</p>
            {/* Pictures of buttons, not buttons: they do nothing here. */}
            <p aria-hidden className="mt-4 grid grid-cols-2 gap-2">
              {[demo.other, demo.wear].map((label, i) => (
                <span
                  key={label}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-button px-2 text-center type-button text-small",
                    i ? "bg-primary text-on-primary shadow-button" : "border border-control",
                  )}
                >
                  {label}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
