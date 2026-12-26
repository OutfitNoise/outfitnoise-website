"use client";
import { usePathname } from "next/navigation";
import { inLocale, LOCALE_LIST, LOCALES, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Normal links to the same page in the other language. They load the page anew, so <html lang> is always right. The theme stays in the browser. */
export function LanguageSwitch({
  locale,
  label,
  full,
  className,
}: {
  locale: Locale;
  label: string;
  /** Whole names instead of short codes. */ full?: boolean;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className={cn("flex", className)}>
      {LOCALE_LIST.map((l) => (
        <a
          key={l}
          href={inLocale(pathname, l)}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          aria-label={full ? undefined : `${l.toUpperCase()}, ${LOCALES[l].nativeName}`}
          className={cn(
            "inline-flex min-h-11 min-w-11 items-center justify-center rounded-button px-2 type-label text-action transition-colors hover:text-ink",
            full && "px-4",
            l === locale ? "text-ink underline decoration-primary decoration-2 underline-offset-6" : "text-muted",
          )}
        >
          {full ? LOCALES[l].nativeName : l.toUpperCase()}
        </a>
      ))}
    </nav>
  );
}
