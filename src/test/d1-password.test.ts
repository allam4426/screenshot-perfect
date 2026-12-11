// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from '@/lib/d1-password.server';

describe('D1 password and session protection', () => {
  it('stores a salted PBKDF2 hash, never the password', async () => {
    const first = await hashPassword('Test password 123');
    const second = await hashPassword('Test password 123');
    expect(first).toMatch(/^pbkdf2-sha256\$100000\$[a-f0-9]{32}\$[a-f0-9]{64}$/);
    expect(first).not.toContain('Test password 123');
    expect(first).not.toBe(second);
    expect(await verifyPassword('Test password 123', first)).toBe(true);
  });

  it('rejects an incorrect password', async () => {
    const stored = await hashPassword('Correct password 123');
    expect(await verifyPassword('Wrong password 123', stored)).toBe(false);
  });

  it('rejects malformed hashes and oversized iteration counts', async () => {
    expect(await verifyPassword('password', 'plaintext')).toBe(false);
    expect(await verifyPassword('password', 'pbkdf2-sha256$999999999$aa$bb')).toBe(false);
  });

  it('generates unique 256-bit tokens and hashes tokens for database lookup', async () => {
    const token = createSessionToken();
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    expect(createSessionToken()).not.toBe(token);
    const digest = await hashSessionToken(token);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toBe(token);
    expect(await hashSessionToken(token)).toBe(digest);
  });
});