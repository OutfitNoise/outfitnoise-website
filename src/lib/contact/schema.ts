import { z } from "zod";
import { CATEGORIES, LIMITS, type ContactField, type FieldError } from "./shared";

const code = (value: FieldError) => value;

/** Line breaks in a header field would be the way to smuggle in more headers. */
const oneLine = (max: number) =>
  z
    .string(code("required"))
    .trim()
    .min(1, code("required"))
    .max(max, code("tooLong"))
    .regex(/^[^\p{Cc}\u2028\u2029]*$/u, code("invalid"));

export const contactSchema = z.object({
  name: oneLine(LIMITS.name),
  email: oneLine(LIMITS.email).pipe(z.email(code("email"))),
  category: z.enum(CATEGORIES, code("invalid")).default("general"),
  subject: oneLine(LIMITS.subject),
  message: z.string(code("required")).trim().min(1, code("required")).min(10, code("tooShort")).max(LIMITS.message, code("tooLong")),
});
export type ContactMessage = z.infer<typeof contactSchema>;

/** One error per field, the first one. */
export function fieldErrors(error: z.ZodError): Partial<Record<ContactField, FieldError>> {
  const errors: Partial<Record<ContactField, FieldError>> = {};
  for (const issue of error.issues) errors[issue.path[0] as ContactField] ??= issue.message as FieldError;
  return errors;
}
