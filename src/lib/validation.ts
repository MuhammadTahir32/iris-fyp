// Client-side checks for the two forms. The Edge Function (task 8) repeats them on the server.

export const INQUIRY_KINDS = [
  { value: "investor", label: "An investor" },
  { value: "incubator", label: "An incubator or accelerator" },
  { value: "university", label: "From a university" },
  { value: "press", label: "From the press" },
  { value: "caregiver", label: "A family member or caregiver" },
  { value: "other", label: "Something else" },
] as const;

export type InquiryKind = (typeof INQUIRY_KINDS)[number]["value"];

export type InquiryInput = {
  kind: InquiryKind | "";
  name: string;
  organisation: string;
  email: string;
  message: string;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const LIMITS = { name: 120, organisation: 160, email: 254, message: 4000 } as const;

// Deliberately simple: something@something.tld. The server is the final check.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | undefined {
  const v = email.trim();
  if (!v) return "Enter your email address.";
  if (v.length > LIMITS.email || !EMAIL_RE.test(v)) return "Enter an email address like name@example.com.";
}

export function validateInquiry(input: InquiryInput): FieldErrors<InquiryInput> {
  const errors: FieldErrors<InquiryInput> = {};
  if (!input.kind) errors.kind = "Choose who you are.";
  if (!input.name.trim()) errors.name = "Enter your name.";
  else if (input.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;
  if (input.organisation.length > LIMITS.organisation)
    errors.organisation = `Keep the organisation under ${LIMITS.organisation} characters.`;
  const email = validateEmail(input.email);
  if (email) errors.email = email;
  if (input.message.trim().length < 10) errors.message = "Write a short message (at least 10 characters).";
  else if (input.message.length > LIMITS.message)
    errors.message = `Keep your message under ${LIMITS.message} characters.`;
  return errors;
}
