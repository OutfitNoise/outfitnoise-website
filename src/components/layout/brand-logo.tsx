import { cn } from "@/lib/cn";

/** The logo of the app without a change: the mark is a mask, so it takes the colours of the theme. The font size sets the size of the whole logo. */
export const BrandLogo = ({
  variant,
  decorative,
  className,
}: {
  variant: "horizontal" | "stacked" | "mark";
  /** The surrounding link already has a name. */ decorative?: boolean;
  className?: string;
}) => (
  <span
    aria-hidden={decorative || undefined}
    {...(variant === "mark" && !decorative ? { role: "img", "aria-label": "OUTFITNOISE" } : {})}
    className={cn("brand-logo", `brand-logo--${variant}`, className)}
  >
    <span aria-hidden className="brand-logo__mark" />
    {variant !== "mark" && (
      <span translate="no" className="brand-logo__word">
        OUTFITNOISE
      </span>
    )}
  </span>
);
