import { describe, expect, it } from 'vitest';
import { PRICES, expiryFrom, isPremium, slipError } from '@/lib/subscription';
describe('subscriptions', () => {
  it('prices', () => { expect(PRICES.monthly.MVR).toBe(125); expect(PRICES.monthly.USD).toBe(8); expect(PRICES.yearly.MVR).toBe(1250); expect(PRICES.yearly.USD).toBe(80); });
  it('monthly adds 30 days, yearly 365', () => {
    const d = new Date('2026-01-01T00:00:00Z');
    expect(expiryFrom('monthly', d).toISOString()).toBe('2026-01-31T00:00:00.000Z');
    expect(expiryFrom('yearly', d).toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
  it('only active unexpired counts', () => {
    const now = new Date('2026-02-01');
    expect(isPremium([{ status: 'active', expires_at: '2026-03-01' }], now)).toBe(true);
    expect(isPremium([{ status: 'active', expires_at: '2026-01-01' }], now)).toBe(false);
    expect(isPremium([{ status: 'pending', expires_at: null }], now)).toBe(false);
  });
  it('slip rules', () => {
    expect(slipError({ type: 'application/pdf', size: 1000 })).toBeNull();
    expect(slipError({ type: 'image/gif', size: 1000 })).not.toBeNull();
    expect(slipError({ type: 'image/png', size: 6 * 1024 * 1024 })).not.toBeNull();
  });
});
