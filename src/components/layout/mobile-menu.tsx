"use client";
import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { ModeChoices, ThemeChoices } from "@/components/themes/theme-choices";
import { ButtonLink } from "@/components/ui/button";
import { GithubMark } from "@/components/ui/github-mark";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { LanguageSwitch } from "./language-switch";
import { NavLinks, type NavItem } from "./nav-links";

type Props = {
  locale: Locale;
  items: NavItem[];
  texts: Pick<Messages["nav"], "openMenu" | "closeMenu" | "menu" | "main" | "language">;
  appearance: Messages["appearance"];
  host: NavItem;
  github: NavItem;
};

export function MobileMenu({ locale, items, texts, appearance, host, github }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label={texts.openMenu}
        className="inline-flex size-12 items-center justify-center rounded-button hover:bg-hover lg:hidden"
      >
        <Menu aria-hidden className="size-6" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-background pt-safe pb-safe text-ink data-[state=open]:animate-appear lg:hidden"
        >
          <div className="page">
            <div className="flex h-(--header) items-center justify-between">
              <Dialog.Title className="type-heading text-sub">{texts.menu}</Dialog.Title>
              <Dialog.Close
                aria-label={texts.closeMenu}
                className="-mr-3 inline-flex size-12 items-center justify-center rounded-button hover:bg-hover"
              >
                <X aria-hidden className="size-6" />
              </Dialog.Close>
            </div>
            <nav aria-label={texts.main} className="border-t border-line">
              <NavLinks items={items} large onNavigate={close} />
            </nav>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <ButtonLink look="primary" size="tall" href={host.href} onClick={close}>
                {host.label}
              </ButtonLink>
              <ButtonLink size="tall" href={github.href}>
                <GithubMark className="size-5" />
                {github.label}
              </ButtonLink>
            </div>
            <LanguageSwitch locale={locale} label={texts.language} full className="mt-6 -ml-4" />
            <div className="mt-4 space-y-4 pb-10">
              <p className="type-heading text-sub">{appearance.title}</p>
              <ThemeChoices texts={appearance} />
              <ModeChoices texts={appearance} />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
