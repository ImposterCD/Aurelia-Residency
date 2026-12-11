export interface ViewingRequestInput {
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
  residence?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function validateViewingRequest(
  raw: ViewingRequestInput
): { valid: true; data: ViewingRequestInput } | { valid: false; error: string } {
  const name = raw.name.trim();
  const email = raw.email.trim().toLowerCase();
  const phone = raw.phone.trim();
  const preferredDate = raw.preferredDate.trim();
  const message = raw.message.trim();
  const residence = raw.residence?.trim();

  if (name.length < 2 || name.length > 120) {
    return { valid: false, error: "Please enter your full name (2–120 characters)." };
  }

  if (!EMAIL_REGEX.test(email) || email.length > 180) {
    return { valid: false, error: "Please enter a valid email address." };
  }

  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 18 || phone.length > 32) {
    return { valid: false, error: "Please enter a valid phone number." };
  }

  if (!DATE_REGEX.test(preferredDate)) {
    return { valid: false, error: "Please choose a valid preferred viewing date (YYYY-MM-DD)." };
  }

  const parsedDate = new Date(`${preferredDate}T00:00:00Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return { valid: false, error: "Preferred viewing date is invalid." };
  }

  if (message.length < 5 || message.length > 2000) {
    return {
      valid: false,
      error: "Please include a short message (5–2000 characters).",
    };
  }

  return {
    valid: true,
    data: {
      name,
      email,
      phone,
      preferredDate,
      message,
      residence: residence ? residence.slice(0, 140) : undefined,
    },
  };
}
