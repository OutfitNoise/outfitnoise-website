import { Piece } from "@/components/showcase/pictures";
import { ButtonLink } from "@/components/ui/button";
import { DiscordMark } from "@/components/ui/discord-mark";
import { LINKS } from "@/config/site";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";

/**
 * The way to the Discord server. A card of our own instead of the widget of Discord: that one is a frame from discord.com, so
 * Discord would learn the address of everybody who only opens the page.
 */
export function DiscordCard({
  texts,
  heading: Heading,
  className,
}: {
  texts: Messages["discord"];
  heading: "h2" | "h3";
  className?: string;
}) {
  return (
    <section
      aria-labelledby="discord"
      data-tile
      className={cn("@container overflow-hidden rounded-image bg-tile text-on-tile shadow-image", className)}
    >
      <div className="grid grid-cols-1 items-center gap-8 p-6 @md:p-8 @3xl:grid-cols-[1fr_auto] @3xl:gap-16 @3xl:px-14 @3xl:py-10">
        <div className="relative mx-auto w-44 max-w-full @3xl:order-last @3xl:w-60">
          <Piece id="tee" sizes="240px" className="w-full rotate-6" />
          <span className="absolute -bottom-3 -left-8 flex size-20 -rotate-12 items-center justify-center rounded-avatar bg-primary text-on-primary shadow-lg @3xl:size-24">
            <DiscordMark className="size-11 @3xl:size-14" />
          </span>
        </div>
        <div>
          <Heading id="discord" className="type-heading text-heading">
            {texts.title}
          </Heading>
          <p className="mt-3 max-w-xl">{texts.text}</p>
          <ButtonLink look="primary" size="tall" href={LINKS.discord} className="mt-6 max-sm:w-full">
            <DiscordMark className="size-5" />
            {texts.join}
          </ButtonLink>
          <p className="mt-3 text-small">{texts.note}</p>
        </div>
      </div>
    </section>
  );
}
