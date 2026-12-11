// Web Crypto only: Cloudflare Workers does not need a Node password library.
// Workers caps a single PBKDF2 operation at 100,000 iterations.
const ITERATIONS = 100_000;
const encoder = new TextEncoder();

function hex(bytes: Uint8Array): string {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function unhex(value: string): Uint8Array<ArrayBuffer> | null {
  if (!/^(?:[a-f0-9]{2})+$/.test(value)) return null;
  return Uint8Array.from(value.match(/.{2}/g) ?? [], byte => Number.parseInt(byte, 16));
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const digest = await derive(password, salt, ITERATIONS);
  return `pbkdf2-sha256$${ITERATIONS}$${hex(salt)}$${hex(digest)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, rounds, saltHex, hashHex, extra] = stored.split('$');
  if (algorithm !== 'pbkdf2-sha256' || extra !== undefined || !saltHex || !hashHex) return false;
  const iterations = Number(rounds);
  if (!Number.isInteger(iterations) || iterations < 1 || iterations > ITERATIONS) return false;
  const salt = unhex(saltHex), expected = unhex(hashHex);
  if (!salt || salt.length !== 16 || !expected || expected.length !== 32) return false;
  const actual = await derive(password, salt, iterations);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= (actual[i] ?? 0) ^ (expected[i] ?? 0);
  return difference === 0;
}

export async function hashSessionToken(token: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(token))));
}

export function createSessionToken(): string {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}