import { compare, hash } from 'bcrypt';

/**
 * bcrypt work factor. Twenty uses bcrypt; 12 is a sensible 2020s default —
 * costly enough to slow brute force, cheap enough for interactive login. Bump
 * it over time as hardware improves (existing hashes embed their own cost, so
 * raising this only affects newly written hashes).
 */
const BCRYPT_COST = 12;

/** Hashes a plaintext password for storage. Never store or log the plaintext. */
export function hashPassword(plain: string): Promise<string> {
  return hash(plain, BCRYPT_COST);
}

/**
 * Constant-time-ish comparison of a candidate password against a stored hash.
 * Returns false (rather than throwing) for a non-match, including malformed
 * hashes, so callers can treat it as a plain boolean check.
 */
export function comparePassword(
  plain: string,
  passwordHash: string,
): Promise<boolean> {
  return compare(plain, passwordHash);
}
