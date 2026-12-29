"use client";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export type NavItem = { href: string; label: string };

export function NavLinks({ items, large, onNavigate }: { items: NavItem[]; large?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return items.map(({ href, label }) => {
    const here = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={here ? "page" : undefined}
        className={cn(
          "transition-colors",
          large
            ? "flex min-h-14 items-center border-b border-line type-display text-heading hover:text-primary"
            : "relative inline-flex min-h-11 items-center px-2.5 xl:px-3 type-navigation text-action whitespace-nowrap after:absolute after:inset-x-2.5 xl:after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:bg-primary after:transition-transform hover:text-ink",
          here ? (large ? "text-primary" : "text-ink") : large ? "text-ink" : "text-secondary after:scale-x-0 hover:after:scale-x-100",
        )}
      >
        {label}
        {href.startsWith("http") && (
          <ArrowUpRight aria-hidden className={cn("shrink-0", large ? "ml-2 size-6" : "ml-1 size-4 max-xl:hidden")} />
        )}
      </Link>
    );
  });
}
