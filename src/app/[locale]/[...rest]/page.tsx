import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { messages } = await getPage();
  return { title: messages.meta.notFound, robots: { index: false } };
}
/** Every unknown address gets the "not found" page in its language. */
export default function Unknown() {
  notFound();
}
