import Image from "next/image";
import { PIECES, SHOT_SIZE, shotFile, themeShotFile, type PieceId, type ShotId, type ShotSize } from "@/config/shots";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import { DEFAULT_APPEARANCE, THEME_IDS } from "@/themes/registry";

const FRAME = "h-auto w-full rounded-image border border-line-strong";

/** One screen of the app. Phones get the picture of a phone, because the one of a computer would be too small to read. */
export function Shot({
  id,
  alt,
  locale,
  sizes,
  className,
}: {
  id: ShotId;
  alt: string;
  locale: Locale;
  sizes: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Image
        src={shotFile(locale, id, "desktop")}
        alt={alt}
        {...SHOT_SIZE.desktop}
        sizes={sizes}
        quality={85}
        className={cn(FRAME, "max-md:hidden")}
      />
      <Image
        src={shotFile(locale, id, "mobile")}
        alt={alt}
        {...SHOT_SIZE.mobile}
        sizes="(max-width: 767px) 92vw, 1px"
        quality={85}
        className={cn(FRAME, "aspect-4/5 object-cover object-top md:hidden")}
      />
    </div>
  );
}

/**
 * The Today page of the app, always in the theme of this website. See the end of src/styles/globals.css. `first`: it is the
 * largest picture that people see at once, so the one for a first visit does not wait for the layout.
 */
export const ThemeFollowingShot = ({
  size,
  alt,
  locale,
  sizes,
  className,
  first,
}: {
  first?: boolean;
  size: ShotSize;
  alt: string;
  locale: Locale;
  sizes: string;
  className?: string;
}) =>
  THEME_IDS.flatMap((theme) =>
    (["light", "dark"] as const).map((mode) => (
      <Image
        key={`${theme}.${mode}`}
        data-shot-theme={theme}
        data-shot-mode={mode}
        src={themeShotFile(locale, theme, mode, size)}
        alt={alt}
        {...SHOT_SIZE[size]}
        sizes={sizes}
        quality={85}
        {...(first && theme === DEFAULT_APPEARANCE.theme && mode === DEFAULT_APPEARANCE.mode && { preload: true, fetchPriority: "high" })}
        className={cn(FRAME, className)}
      />
    )),
  );

export const Piece = ({ id, alt = "", sizes, className }: { id: PieceId; alt?: string; sizes: string; className?: string }) => (
  <Image src={`/pieces/${id}.webp`} alt={alt} {...PIECES[id]} sizes={sizes} className={cn("h-auto", className)} />
);
