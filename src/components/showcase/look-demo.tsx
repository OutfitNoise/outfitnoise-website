"use client";
import { Check, Shuffle } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PieceId } from "@/config/shots";
import type { Messages } from "@/i18n/messages";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/fill";
import { Piece } from "./pictures";

/** Where a piece lies on the ground, in percent. */
const LOOKS: { id: PieceId; place: string }[][] = [
  [
    { id: "tee", place: "left-[8%] top-[7%] w-[41%]" },
    { id: "cargo", place: "right-[9%] top-[8%] w-[34%]" },
    { id: "sneaker", place: "left-[7%] bottom-[7%] w-[27%]" },
    { id: "beanie", place: "left-[37%] bottom-[12%] w-[17%]" },
  ],
  [
    { id: "tee", place: "left-[22%] top-[20%] w-[34%]" },
    { id: "jacket", place: "left-[4%] top-[5%] w-[44%]" },
    { id: "cargo", place: "right-[7%] top-[8%] w-[34%]" },
    { id: "sneaker", place: "left-[14%] bottom-[7%] w-[29%]" },
  ],
  [
    { id: "cargo", place: "left-[9%] top-[8%] w-[34%]" },
    { id: "tee", place: "right-[9%] top-[7%] w-[41%]" },
    { id: "necklace", place: "right-[34%] bottom-[8%] w-[16%]" },
    { id: "sneaker", place: "right-[5%] bottom-[8%] w-[26%]" },
  ],
];

type Props = { texts: Messages["showcase"]["demo"]; pieces: Messages["pieces"]; className?: string };

/** A small simulation of the Today page with fixed looks. It sends nothing and saves nothing. */
export function LookDemo({ texts, pieces, className }: Props) {
  const [index, setIndex] = useState(0);
  const [worn, setWorn] = useState(false);
  const look = LOOKS[index]!;
  const description = fill(texts.look, { number: index + 1, count: LOOKS.length, pieces: look.map(({ id }) => pieces[id]).join(", ") });
  return (
    <div className={cn("grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-end", className)}>
      <div
        data-tile
        role="img"
        aria-label={description}
        className="relative aspect-square overflow-hidden rounded-image bg-tile sm:aspect-4/3"
      >
        <AnimatePresence initial={false}>
          <m.div key={index} className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            {look.map(({ id, place }, i) => (
              <m.div
                key={id}
                className={cn("absolute", place)}
                initial={{ opacity: 0, y: 28, rotate: i % 2 ? 3 : -3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 24, delay: i * 0.05 }}
              >
                <Piece id={id} sizes="(max-width: 1023px) 40vw, 360px" className="w-full" />
              </m.div>
            ))}
          </m.div>
        </AnimatePresence>
      </div>
      <div>
        <p className="inline-block rounded-badge border border-line-strong px-2 py-1 meta text-secondary">{texts.badge}</p>
        <h3 className="mt-4 type-display text-title">{texts.title}</h3>
        <p className="text-secondary">{texts.weather}</p>
        <div aria-live="polite" className="mt-6 min-h-16">
          <p className="type-heading text-sub">{texts.names[index]}</p>
          <p className="sr-only">{description}</p>
          {worn && <p className="mt-1 animate-appear text-small text-secondary">{texts.wornText}</p>}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            onClick={() => {
              setIndex((index + 1) % LOOKS.length);
              setWorn(false);
            }}
          >
            <Shuffle aria-hidden className="size-5" />
            {texts.other}
          </Button>
          <Button look="primary" aria-pressed={worn} onClick={() => setWorn(!worn)}>
            {worn && <Check aria-hidden className="size-5" />}
            {worn ? texts.worn : texts.wear}
          </Button>
        </div>
      </div>
    </div>
  );
}
