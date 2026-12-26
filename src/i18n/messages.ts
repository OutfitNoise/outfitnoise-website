import de from "../../messages/de.json";
import en from "../../messages/en.json";
import type { Locale } from "./config";

/** English is the source: its keys are the type of every language. */
export type Messages = typeof en;
export const MESSAGES: Record<Locale, Messages> = { en, de };
