"use client";
import { useSyncExternalStore } from "react";
import { DEFAULT_APPEARANCE, readAppearance, THEME_KEY, writeAppearance, type Appearance } from "./registry";

/** Two attributes on <html> are the whole switch, everything visible follows from CSS. So nothing renders again, and forms and the scroll position stay. */
const listeners = new Set<() => void>();
const root = () => document.documentElement;
const current = () => `${root().dataset.theme}.${root().dataset.mode}`;

/** Browsers tint their bar with this. */
function tintBrowser() {
  const color = getComputedStyle(document.body).backgroundColor;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.content = color;
  });
}

function write({ theme, mode }: Appearance) {
  root().dataset.switching = ""; // or every button would start its own change of colour on top
  root().dataset.theme = theme;
  root().dataset.mode = mode;
  void root().offsetHeight;
  delete root().dataset.switching;
  tintBrowser();
}

let change: ViewTransition | undefined;
function show(next: Appearance) {
  if (current() !== writeAppearance(next)) {
    change?.skipTransition();
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) write(next);
    else {
      // One soft change of the whole picture instead of one per element. The newest choice always wins.
      wanted = next;
      change = document.startViewTransition(() => write(wanted ?? next));
      change.ready.catch(() => {});
      change.updateCallbackDone.then(notify, notify);
      change.finished.catch(() => {});
      return;
    }
  }
  notify();
}
let wanted: Appearance | undefined;
const notify = () => listeners.forEach((listener) => listener());

export function setAppearance(next: Appearance) {
  try {
    localStorage.setItem(THEME_KEY, writeAppearance(next));
  } catch {
    // Without storage the choice lasts until the page is left.
  }
  show(next);
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    window.addEventListener("storage", fromOtherTab);
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", tintBrowser);
    tintBrowser();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener("storage", fromOtherTab);
    window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change", tintBrowser);
  };
}
function fromOtherTab(event: StorageEvent) {
  const next = event.key === THEME_KEY && readAppearance(event.newValue);
  if (next) show(next);
}

/** What the page shows. The server and the first render always say NOISE, so hydration never differs. */
export function useAppearance(): Appearance {
  const text = useSyncExternalStore(subscribe, current, () => writeAppearance(DEFAULT_APPEARANCE));
  return readAppearance(text) ?? DEFAULT_APPEARANCE;
}
