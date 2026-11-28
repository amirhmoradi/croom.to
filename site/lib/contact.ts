// What the contact relay accepts (docs/cfworkers/contact-handler.js in the
// repository): the six kinds of message, and a maximum length per field. The
// form enforces the same limits, so a message is never refused for its size.

export const INQUIRY_TYPES = ["general", "technical", "enterprise", "partnership", "contribution", "other"] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

/** Maximum number of characters per field. */
export const LIMITS = { name: 100, email: 100, organization: 200, subject: 200, message: 5000 } as const;

/** Kinds of message for which the relay requires an organization. */
export const NEEDS_ORGANIZATION: readonly InquiryType[] = ["enterprise", "partnership"];

export const isInquiryType = (v: string | null): v is InquiryType =>
  (INQUIRY_TYPES as readonly string[]).includes(v ?? "");
