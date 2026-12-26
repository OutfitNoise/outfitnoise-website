import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** The sizes of src/styles/globals.css. Without them, a size and a colour ("text-body text-ink") would look like the same thing. */
const merge = extendTailwindMerge({
  extend: { theme: { text: ["display", "hero", "title", "heading", "sub", "action", "lead", "body", "small", "meta"] } },
});
export const cn = (...classes: ClassValue[]) => merge(clsx(classes));
