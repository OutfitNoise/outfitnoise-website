/** What the form needs at once. The schema with its library follows only when somebody sends. */
export const CATEGORIES = ["general", "technical", "cooperation", "feedback", "licensing", "other"] as const;
export const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 } as const;
export const FIELDS = ["name", "email", "category", "subject", "message"] as const;
export type ContactField = (typeof FIELDS)[number];
/** Codes. The page shows the sentence in its language. */
export type FieldError = "required" | "email" | "tooLong" | "tooShort" | "invalid";
/** People never see this field. Whoever fills it in is a program. */
export const HONEYPOT = "website";
export type ContactResult =
  | { ok: true }
  | {
      ok: false;
      code: "invalid" | "tooLarge" | "rateLimited" | "unavailable" | "forbidden" | "failed";
      fields?: Partial<Record<ContactField, FieldError>>;
    };
