"use client";
import { AnimatePresence, domAnimation, LazyMotion, MotionConfig } from "motion/react";
import * as m from "motion/react-m";
import { Tabs } from "radix-ui";
import { useState } from "react";
import type { ShotId } from "@/config/shots";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n/messages";
import { LookDemo } from "./look-demo";
import { Shot } from "./pictures";

const VIEWS = ["demo", "closet", "item", "rating", "noise-ai", "appearance"] as const satisfies readonly (ShotId | "demo")[];

type Props = { locale: Locale; texts: Messages["showcase"]; shots: Messages["shots"]; pieces: Messages["pieces"] };

/** The app in six views: one small demo and five real screenshots. */
export function Showcase({ locale, texts, shots, pieces }: Props) {
  const [view, setView] = useState<string>("demo");
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Tabs.Root value={view} onValueChange={setView}>
          <Tabs.List aria-label={texts.tabs} className="no-bar flex gap-1 overflow-x-auto border-b border-line-strong">
            {VIEWS.map((id) => (
              <Tabs.Trigger
                key={id}
                value={id}
                className="min-h-12 shrink-0 border-b-3 border-transparent px-4 type-navigation text-action text-muted -outline-offset-3 transition-colors hover:text-ink data-[state=active]:border-primary data-[state=active]:text-ink"
              >
                {texts.views[id].label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {VIEWS.map((id) => (
            <Tabs.Content key={id} value={id} className="pt-6 md:pt-10">
              <AnimatePresence initial={false}>
                <m.div
                  key={id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  {id === "demo" ? (
                    <LookDemo texts={texts.demo} pieces={pieces} />
                  ) : (
                    <div className="grid gap-6 lg:grid-cols-[1fr_3fr] lg:items-end">
                      <div className="max-w-md">
                        <h3>{texts.views[id].label}</h3>
                        <p className="mt-2 text-secondary">{texts.views[id].text}</p>
                        <p className="mt-4 meta text-muted">{texts.real}</p>
                      </div>
                      <Shot id={id} alt={shots[id]} locale={locale} sizes="(max-width: 1023px) 92vw, 960px" />
                    </div>
                  )}
                </m.div>
              </AnimatePresence>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </MotionConfig>
    </LazyMotion>
  );
}
