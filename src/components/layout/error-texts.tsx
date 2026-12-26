"use client";
import { createContext, type ReactNode, use } from "react";
import type { Messages } from "@/i18n/messages";

const Context = createContext<Messages["error"] | null>(null);
/** The error page is a client component and can load nothing any more. So the layout gives it its texts beforehand. */
export const ErrorTexts = ({ value, children }: { value: Messages["error"]; children: ReactNode }) => (
  <Context value={value}>{children}</Context>
);
export const useErrorTexts = () => use(Context);
