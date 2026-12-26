"use client";
import { Palette } from "lucide-react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { useState } from "react";
import type { Messages } from "@/i18n/messages";
import { fill } from "@/lib/fill";
import { THEMES } from "@/themes/registry";
import { useAppearance } from "@/themes/store";
import { ModeChoices, ThemeChoices } from "./theme-choices";

export function ThemeSwitcher({ texts, themesHref }: { texts: Messages["appearance"]; themesHref: string }) {
  const { theme } = useAppearance();
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={fill(texts.button, { theme: THEMES[theme].name })}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-button px-2 type-navigation text-action transition-colors hover:bg-hover data-[state=open]:bg-active"
      >
        <Palette aria-hidden className="size-5" />
        <span translate="no" className="max-xl:hidden">
          {THEMES[theme].name}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          aria-label={texts.title}
          className="z-50 max-h-(--radix-popover-content-available-height) w-88 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-popover border border-line-strong bg-popover p-4 shadow-lg data-[state=open]:animate-appear"
        >
          <p className="mb-3 text-small text-secondary">{texts.text}</p>
          <ThemeChoices texts={texts} />
          <p className="mt-4 mb-2 type-label text-small">{texts.mode}</p>
          <ModeChoices texts={texts} />
          <Link href={themesHref} onClick={() => setOpen(false)} className="mt-3 inline-flex min-h-11 items-center link text-small">
            {texts.more}
          </Link>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
