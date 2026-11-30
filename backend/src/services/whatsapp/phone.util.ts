/**
 * Normalize Pakistani (and common international) phone numbers.
 * Example: 03335789091 → +923335789091 (E.164 for SMSGate)
 */
export function normalizePhoneDigits(rawPhone: string): string {
  const trimmed = String(rawPhone ?? "").trim();
  if (!trimmed) {
    throw new Error("Phone number is required");
  }

  // Strip any legacy @c.us / @g.us suffix if present
  const cleaned = trimmed.replace(/@c\.us$/i, "").replace(/@g\.us$/i, "");
  let digits = cleaned.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  // Local Pakistani mobile: 03XXXXXXXXX → 923XXXXXXXXX
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  }

  // 10-digit national number without leading 0 (e.g. 3335789091)
  if (!digits.startsWith("92") && digits.length === 10) {
    digits = `92${digits}`;
  }

  if (digits.length < 10) {
    throw new Error(`Invalid phone number: ${rawPhone}`);
  }

  return digits;
}

/** E.164 format with leading '+' for SMSGate (e.g. +923335789091). */
export function toE164Phone(rawPhone: string): string {
  return `+${normalizePhoneDigits(rawPhone)}`;
}

/** Legacy alias kept for controller compatibility; returns E.164 phone number. */
export function toWhatsAppChatId(rawPhone: string): string {
  return toE164Phone(rawPhone);
}
