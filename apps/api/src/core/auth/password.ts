/**
 * Password hashing — reusable auth infrastructure (docs/AGENTS.md §2: `core/`
 * must stay MintLaunch-agnostic).
 *
 * scrypt from `node:crypto` is used deliberately: memory-hard, part of Node
 * core, zero native add-ons — so it behaves identically in dev and inside the
 * `node:20-slim` container (no build tools, no glibc/musl surprises).
 *
 * Encoded format: `scrypt$N$r$p$<salt base64>$<hash base64>`
 */

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
/** scrypt needs ~128·N·r bytes; raise the default 32 MB ceiling with headroom. */
const MAX_MEM = 64 * 1024 * 1024;

function deriveKey(
  password: string,
  salt: Buffer,
  keyLength: number,
  n: number,
  r: number,
  p: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, { N: n, r, p, maxmem: MAX_MEM }, (error, key) => {
      if (error) {
        reject(error);
      } else {
        resolve(key);
      }
    });
  });
}

/** Hash a plaintext password with a fresh random salt. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await deriveKey(password, salt, KEY_LENGTH, SCRYPT_N, SCRYPT_R, SCRYPT_P);

  return ["scrypt", SCRYPT_N, SCRYPT_R, SCRYPT_P, salt.toString("base64"), key.toString("base64")].join(
    "$",
  );
}

/** Constant-time verification of a plaintext password against a stored hash. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") {
    return false;
  }

  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p) || n <= 0 || r <= 0 || p <= 0) {
    return false;
  }

  const salt = Buffer.from(parts[4] ?? "", "base64");
  const expected = Buffer.from(parts[5] ?? "", "base64");
  if (salt.length === 0 || expected.length === 0) {
    return false;
  }

  const actual = await deriveKey(password, salt, expected.length, n, r, p);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/**
 * Lazily-computed throwaway hash used to equalise work between "email exists"
 * and "email does not exist" logins — defeats account-enumeration timing
 * attacks. Computed once per process, from random data, never matches anyone.
 */
let timingDummyHash: Promise<string> | undefined;

/**
 * Burn the same CPU as a real verification when the account does not exist.
 * Call this instead of skipping the check on an unknown email.
 */
export async function dummyVerify(password: string): Promise<void> {
  timingDummyHash ??= hashPassword(randomBytes(KEY_LENGTH).toString("hex"));
  await verifyPassword(password, await timingDummyHash);
}
