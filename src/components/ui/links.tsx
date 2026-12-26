import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A link to another page here, or to an address outside. The arrow shows which one it is. */
export function ArrowLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const outside = /^https?:/.test(href);
  const Icon = outside ? ArrowUpRight : ArrowRight;
  const Tag = outside ? "a" : Link;
  return (
    <Tag href={href} className={cn("group inline-flex min-h-11 items-center gap-2 type-button text-action text-ink", className)}>
      <span className="underline decoration-primary decoration-2 underline-offset-6">{children}</span>
      <Icon
        aria-hidden
        className={cn(
          "size-5 shrink-0 text-primary transition-transform",
          outside ? "group-hover:-translate-y-0.5 group-hover:translate-x-0.5" : "group-hover:translate-x-1",
        )}
      />
    </Tag>
  );
}
