import type { Locale } from "@/i18n/config";

/**
 * Taken from the legal notice and the privacy policy of https://kaempf.dev on 2026-12-26. Keep both in step.
 * These values appear on /imprint and /privacy. While a required value is null, both pages show a clear notice and are not indexed.
 * Which details the law requires depends on the owner and the country. This file is no legal advice.
 */
export type Owner = {
  /** Full legal name of the person or company that runs this website. */ name: string | null;
  /** Street and number. */ street: string | null;
  /** Postal code and city. */ city: string | null;
  country: string | null;
  /** An address that people can reach directly. */ email: string | null;
  /** Optional. */ phone: string | null;
  /** Optional, for example "DE123456789". */ vatId: string | null;
  /** Who hosts the server: name and country, for example "Example Hosting GmbH, Germany". */ hosting: string | null;
  /** How long the server and the proxy keep access logs, for example 14. */ logDays: number | null;
  /** For the privacy policy: legal bases, rights of visitors and supervisory authority, in every language. Paragraphs are separated by an empty line. */ legalNotes: Record<
    Locale,
    string
  > | null;
};

export const OWNER: Owner = {
  name: "Patrick Kämpf",
  street: "Mühlenweg 2",
  city: "57399 Kirchhundem",
  country: "Deutschland",
  email: "info@kaempf.dev",
  phone: null,
  vatId: null,
  hosting: "STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin",
  logDays: 14,
  legalNotes: {
    en: [
      "Legal bases: We process visits to the website and the access logs under Art. 6(1)(f) GDPR. Our legitimate interest is a secure and available website. We process messages from the contact form or by email under Art. 6(1)(f) GDPR to answer you, and under point (b) when they concern a contract, for example a commercial licence. The limit on messages protects against abuse, also under point (f). Your browser stores the chosen theme only because you ask for it, under section 25(2) no. 2 of the German TDDDG.",
      "Recipients and duration: STRATO GmbH runs the server and the mailbox on our behalf (Art. 28 GDPR). The server is in the European Union. We usually delete messages that lead to no contract after six months, unless the law requires us to keep them. You do not have to give us any data. Without an email address and a message, however, we cannot answer. There are no automated decisions and no profiling.",
      "Your rights: You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18) and data portability (Art. 20). Write to the email address above.",
      "Right to object: Where we process data under Art. 6(1)(f) GDPR, you can object at any time on grounds relating to your particular situation (Art. 21 GDPR).",
      "Complaint: You can complain to a data protection authority (Art. 77 GDPR). The authority responsible for us is the Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, www.ldi.nrw.de.",
    ].join("\n\n"),
    de: [
      "Rechtsgrundlagen: Den Aufruf der Website und die Zugriffsprotokolle verarbeiten wir nach Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist eine sichere und erreichbare Website. Nachrichten über das Kontaktformular oder per E-Mail verarbeiten wir nach Art. 6 Abs. 1 lit. f DSGVO, um dir zu antworten, und nach lit. b, wenn es um einen Vertrag geht, zum Beispiel um eine kommerzielle Lizenz. Die Begrenzung der Nachrichten schützt vor Missbrauch, ebenfalls nach lit. f. Das gewählte Theme speichert dein Browser nur auf deinen Wunsch, nach § 25 Abs. 2 Nr. 2 TDDDG.",
      "Empfänger und Dauer: Die STRATO GmbH betreibt Server und Postfach in unserem Auftrag (Art. 28 DSGVO). Der Server steht in der Europäischen Union. Nachrichten ohne Vertrag löschen wir in der Regel nach sechs Monaten, sofern keine gesetzliche Pflicht zur Aufbewahrung besteht. Eine Pflicht, uns Daten zu geben, gibt es nicht. Ohne E-Mail-Adresse und Nachricht können wir aber nicht antworten. Automatisierte Entscheidungen oder Profiling gibt es nicht.",
      "Deine Rechte: Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20). Schreib dafür an die E-Mail-Adresse oben.",
      "Widerspruchsrecht: Verarbeiten wir Daten nach Art. 6 Abs. 1 lit. f DSGVO, kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).",
      "Beschwerde: Du kannst dich bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO). Für uns zuständig ist die Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, www.ldi.nrw.de.",
    ].join("\n\n"),
  },
};

const REQUIRED = [
  "name",
  "street",
  "city",
  "country",
  "email",
  "hosting",
  "logDays",
  "legalNotes",
] as const satisfies readonly (keyof Owner)[];
export const missingOwnerFields = (owner: Owner) => REQUIRED.filter((field) => owner[field] === null || owner[field] === "");
export const legalComplete = missingOwnerFields(OWNER).length === 0;
