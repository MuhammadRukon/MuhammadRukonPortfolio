/** Shared by the form and /api/contact, so both apply the same limits. */
export const LIMITS = { name: 100, email: 200, messageMin: 10, message: 5000 };

export type Fields = { name: string; email: string; message: string };
export type Errors = Partial<Record<keyof Fields, string>>;

// One plain address: no spaces, commas or brackets, since it may end up in a Reply-To.
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:".]{2,}$/;
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g;
// Same, but tabs and line breaks stay.
const CONTROL_IN_TEXT = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/g;

export function validate(input: Record<string, unknown>): {
  data: Fields;
  errors: Errors;
} {
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  const data = {
    name: text(input.name).replace(CONTROL, " ").trim(),
    email: text(input.email).trim(),
    message: text(input.message)
      .replace(/\r\n?/g, "\n")
      .replace(CONTROL_IN_TEXT, "")
      .trim(),
  };
  const errors: Errors = {};

  if (!data.name) errors.name = "Enter your name.";
  else if (data.name.length > LIMITS.name)
    errors.name = `Keep your name under ${LIMITS.name} characters.`;

  if (data.email.length > LIMITS.email || !EMAIL.test(data.email))
    errors.email = "Enter a valid email address.";

  if (data.message.length < LIMITS.messageMin)
    errors.message = `Write at least ${LIMITS.messageMin} characters.`;
  else if (data.message.length > LIMITS.message)
    errors.message = `Keep your message under ${LIMITS.message} characters.`;

  return { data, errors };
}
