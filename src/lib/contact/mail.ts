import "server-only";
import nodemailer, { type SendMailOptions } from "nodemailer";
import type { Locale } from "@/i18n/config";
import type { MailConfig } from "./config";
import type { ContactMessage } from "./schema";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]!);

/** The mail goes to the owner of the website, so it is in English. Sender and recipient come only from the configuration. */
export function buildMail(message: ContactMessage, locale: Locale, config: Pick<MailConfig, "from" | "to">): SendMailOptions {
  const rows = [
    ["Name", message.name],
    ["Email", message.email],
    ["Category", message.category],
    ["Subject", message.subject],
    ["Website language", locale],
  ] as const;
  return {
    from: config.from,
    to: config.to,
    // As an object, so that nodemailer encodes the name and nobody can add a second address.
    replyTo: { name: message.name, address: message.email },
    subject: `[OUTFITNOISE · ${message.category}] ${message.subject}`,
    text: `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${message.message}\n`,
    html: `<!doctype html><html lang="en"><body style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#0b0b0b"><table cellpadding="4">${rows
      .map(([label, value]) => `<tr><th align="left">${label}</th><td>${escapeHtml(value)}</td></tr>`)
      .join("")}</table><hr><div style="white-space:pre-wrap">${escapeHtml(message.message)}</div></body></html>`,
    // Text from a stranger must never read files or addresses.
    disableFileAccess: true,
    disableUrlAccess: true,
  };
}

export async function sendMail(message: ContactMessage, locale: Locale, config: MailConfig) {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    // A password never leaves without encryption.
    requireTLS: !config.secure && Boolean(config.auth),
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  try {
    await transport.sendMail(buildMail(message, locale, config));
  } finally {
    transport.close();
  }
}
