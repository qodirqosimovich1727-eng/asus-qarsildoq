/**
 * Shared validation utilities.
 */

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UZ_PHONE_REGEX = /^\+998[0-9]{9}$/;
const SKU_REGEX = /^[A-Za-z0-9\-_]{2,50}$/;

/**
 * Validates an email address format.
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Validates a phone number in Uzbekistan format (+998XXXXXXXXX).
 */
export function isValidPhone(phone: string): boolean {
  if (!phone || typeof phone !== 'string') return false;
  const cleaned = phone.replace(/[\s\-()]/g, '');
  return UZ_PHONE_REGEX.test(cleaned);
}

/**
 * Validates a UUID v4 format.
 */
export function isValidUUID(uuid: string): boolean {
  if (!uuid || typeof uuid !== 'string') return false;
  return UUID_REGEX.test(uuid);
}

/**
 * Validates a product SKU format (alphanumeric, hyphens, underscores, 2-50 chars).
 */
export function isValidSku(sku: string): boolean {
  if (!sku || typeof sku !== 'string') return false;
  return SKU_REGEX.test(sku);
}

/**
 * Validates an EAN-13 barcode with checksum verification.
 */
export function isValidBarcode(barcode: string): boolean {
  if (!barcode || typeof barcode !== 'string') return false;
  if (barcode.length !== 13) return false;
  if (!/^\d{13}$/.test(barcode)) return false;

  const digits = barcode.split('').map(Number);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += digits[i] * (i % 2 === 0 ? 1 : 3);
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === digits[12];
}

/**
 * Evaluates password strength and returns a score from 0-4.
 * 0 = very weak, 1 = weak, 2 = fair, 3 = strong, 4 = very strong
 */
export function passwordStrength(password: string): number {
  if (!password || typeof password !== 'string') return 0;

  let score = 0;

  // Length checks
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;

  // Character variety checks
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  // Penalize common patterns
  if (/^[a-zA-Z]+$/.test(password)) score = Math.max(0, score - 1);
  if (/^[0-9]+$/.test(password)) score = Math.max(0, score - 1);
  if (/(.)\1{2,}/.test(password)) score = Math.max(0, score - 1);

  return Math.min(4, Math.max(0, score));
}
