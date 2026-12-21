import { RegisteredUserAccount } from '../types/site';

export const REGISTERED_USERS_KEY = 'hcc_registered_users_v1';
export const CURRENT_USER_ID_KEY = 'hcc_current_user_id_v1';

const PBKDF2_ITERATIONS = 100_000;
const HASH_LENGTH_BITS = 256;

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const len = Math.floor(clean.length / 2);
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function generateSaltHex(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes);
  }
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  return bytesToHex(bytes);
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Pure Web Crypto PBKDF2-SHA256 password hashing (never stores plaintext passwords).
 */
export async function hashPassword(password: string, saltHex: string): Promise<string> {
  if (
    typeof crypto === 'undefined' ||
    !crypto.subtle ||
    typeof TextEncoder === 'undefined'
  ) {
    // Fallback strictly for environments without Web Crypto subtle (rare in modern HTTPS/localhost)
    throw new Error('CRYPTO_UNAVAILABLE');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    HASH_LENGTH_BITS
  );
  return bytesToHex(new Uint8Array(derivedBits));
}

export function normalizeContact(raw: string): {
  valid: boolean;
  contactType: 'email' | 'phone';
  normalized: string;
  display: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, contactType: 'phone', normalized: '', display: '' };
  }
  if (trimmed.includes('@')) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
    return {
      valid: emailOk,
      contactType: 'email',
      normalized: trimmed.toLowerCase(),
      display: trimmed.toLowerCase(),
    };
  }
  const digits = trimmed.replace(/\D/g, '');
  const phoneOk = digits.length >= 7 && digits.length <= 15;
  return {
    valid: phoneOk,
    contactType: 'phone',
    normalized: digits,
    display: trimmed,
  };
}

function sanitizeUser(raw: unknown): RegisteredUserAccount | null {
  if (!raw || typeof raw !== 'object') return null;
  const u = raw as Record<string, unknown>;
  if (
    typeof u.id !== 'string' ||
    !u.id.trim() ||
    typeof u.fullName !== 'string' ||
    !u.fullName.trim() ||
    typeof u.contact !== 'string' ||
    !u.contact.trim() ||
    typeof u.normalizedContact !== 'string' ||
    !u.normalizedContact.trim() ||
    typeof u.passwordSalt !== 'string' ||
    !u.passwordSalt ||
    typeof u.passwordHash !== 'string' ||
    !u.passwordHash
  ) {
    return null;
  }
  return {
    id: u.id,
    fullName: u.fullName.trim().slice(0, 80),
    contact: u.contact.trim().slice(0, 120),
    normalizedContact: u.normalizedContact.trim().toLowerCase(),
    contactType: u.contactType === 'email' ? 'email' : 'phone',
    passwordSalt: u.passwordSalt,
    passwordHash: u.passwordHash,
    calendarAccess: u.calendarAccess === true,
    paidDesignsAccess: u.paidDesignsAccess === true,
    createdAt:
      typeof u.createdAt === 'string' && u.createdAt
        ? u.createdAt
        : new Date().toISOString(),
  };
}

export function loadRegisteredUsers(): RegisteredUserAccount[] {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeUser)
      .filter((x): x is RegisteredUserAccount => x !== null);
  } catch {
    return [];
  }
}

export function saveRegisteredUsers(users: RegisteredUserAccount[]): boolean {
  try {
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

export function loadCurrentUserId(): string {
  try {
    return (localStorage.getItem(CURRENT_USER_ID_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveCurrentUserId(userId: string): void {
  try {
    localStorage.setItem(CURRENT_USER_ID_KEY, userId.trim());
  } catch {
    // Ignore storage quota issues
  }
}

export function clearCurrentUserId(): void {
  try {
    localStorage.removeItem(CURRENT_USER_ID_KEY);
  } catch {
    // Ignore storage errors
  }
}

export type AuthErrorCode =
  | 'NAME_REQUIRED'
  | 'INVALID_CONTACT'
  | 'PASSWORD_SHORT'
  | 'DUPLICATE_CONTACT'
  | 'USER_NOT_FOUND'
  | 'WRONG_PASSWORD'
  | 'STORAGE_FAILED'
  | 'CRYPTO_UNAVAILABLE';

export interface AuthResult {
  ok: boolean;
  user?: RegisteredUserAccount;
  users?: RegisteredUserAccount[];
  errorCode?: AuthErrorCode;
}

export async function registerUserAccount(
  fullName: string,
  contactInput: string,
  password: string,
  existingUsers: RegisteredUserAccount[]
): Promise<AuthResult> {
  const cleanName = fullName.trim().slice(0, 80);
  if (cleanName.length < 2) {
    return { ok: false, errorCode: 'NAME_REQUIRED' };
  }

  const contactInfo = normalizeContact(contactInput);
  if (!contactInfo.valid) {
    return { ok: false, errorCode: 'INVALID_CONTACT' };
  }

  if (password.length < 6 || password.length > 128) {
    return { ok: false, errorCode: 'PASSWORD_SHORT' };
  }

  const alreadyExists = existingUsers.some(
    (u) => u.normalizedContact === contactInfo.normalized
  );
  if (alreadyExists) {
    return { ok: false, errorCode: 'DUPLICATE_CONTACT' };
  }

  let passwordHash: string;
  const passwordSalt = generateSaltHex();
  try {
    passwordHash = await hashPassword(password, passwordSalt);
  } catch {
    return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
  }

  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `usr-${crypto.randomUUID()}`
      : `usr-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;

  const newUser: RegisteredUserAccount = {
    id,
    fullName: cleanName,
    contact: contactInfo.display,
    normalizedContact: contactInfo.normalized,
    contactType: contactInfo.contactType,
    passwordSalt,
    passwordHash,
    calendarAccess: false,
    paidDesignsAccess: false,
    createdAt: new Date().toISOString(),
  };

  const nextUsers = [newUser, ...existingUsers];
  if (!saveRegisteredUsers(nextUsers)) {
    return { ok: false, errorCode: 'STORAGE_FAILED' };
  }
  saveCurrentUserId(newUser.id);
  return { ok: true, user: newUser, users: nextUsers };
}

export async function loginUserAccount(
  contactInput: string,
  password: string,
  existingUsers: RegisteredUserAccount[]
): Promise<AuthResult> {
  const contactInfo = normalizeContact(contactInput);
  if (!contactInfo.valid) {
    return { ok: false, errorCode: 'INVALID_CONTACT' };
  }
  if (!password) {
    return { ok: false, errorCode: 'WRONG_PASSWORD' };
  }

  const found = existingUsers.find(
    (u) => u.normalizedContact === contactInfo.normalized
  );
  if (!found) {
    return { ok: false, errorCode: 'USER_NOT_FOUND' };
  }

  let computedHash: string;
  try {
    computedHash = await hashPassword(password, found.passwordSalt);
  } catch {
    return { ok: false, errorCode: 'CRYPTO_UNAVAILABLE' };
  }

  if (!timingSafeEqualHex(computedHash, found.passwordHash)) {
    return { ok: false, errorCode: 'WRONG_PASSWORD' };
  }

  saveCurrentUserId(found.id);
  return { ok: true, user: found, users: existingUsers };
}

export function formatAccountDate(iso: string, locale: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    const intlLocale =
      locale === 'bn'
        ? 'bn-BD'
        : locale === 'ur'
          ? 'ur-PK'
          : locale === 'ar'
            ? 'ar-SA'
            : 'en-IN';
    return new Intl.DateTimeFormat(intlLocale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}
