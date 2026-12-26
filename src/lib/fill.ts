/** Puts values into "{name}" places. For texts that change in the browser, so that no message parser has to be loaded there. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
