import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonStyle = cva(
  "inline-flex items-center justify-center gap-2 rounded-button px-5 text-center type-button text-action transition-[background-color,border-color,color,opacity,scale] duration-(--motion-fast) not-disabled:hover:scale-(--motion-hover-scale) active:scale-(--motion-press-scale) disabled:opacity-45 disabled:active:scale-100",
  {
    variants: {
      look: {
        primary: "bg-primary text-on-primary shadow-button hover:bg-primary-hover active:bg-primary-active",
        quiet:
          "border border-control bg-transparent text-ink hover:bg-hover active:bg-active aria-pressed:border-selected aria-pressed:bg-selected aria-pressed:text-on-selected",
        plain: "text-ink hover:bg-hover active:bg-active",
      },
      size: { tall: "min-h-14 py-2", normal: "min-h-12 py-1.5", small: "min-h-11 px-3 py-1" },
    },
    defaultVariants: { look: "quiet", size: "normal" },
  },
);
type Style = VariantProps<typeof buttonStyle>;

export const Button = ({ look, size, className, type = "button", ...rest }: ComponentProps<"button"> & Style) => (
  <button type={type} className={cn(buttonStyle({ look, size }), className)} {...rest} />
);
export const ButtonLink = ({ look, size, className, ...rest }: ComponentProps<typeof Link> & Style) => (
  <Link className={cn(buttonStyle({ look, size }), className)} {...rest} />
);
