export type Plan = 'monthly' | 'yearly';
export type Currency = 'MVR' | 'USD';
export type Bank = 'BML' | 'MIB';
export const PRICES: Record<Plan, Record<Currency, number>> = { monthly: { MVR: 125, USD: 8 }, yearly: { MVR: 1250, USD: 80 } };
export const BANKS: Record<Bank, { name: string; holder: string; accounts: Record<Currency, string> }> = {
  BML: { name: 'Bank of Maldives', holder: 'AZZAM A NASEER', accounts: { MVR: '7730000764158', USD: '7730000362147' } },
  MIB: { name: 'Maldives Islamic Bank', holder: 'AZZAM A. N.', accounts: { MVR: '90103102006101000', USD: '90103102006102000' } },
};
export const SLIP_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const SLIP_MAX = 5 * 1024 * 1024;
export function slipError(file: { type: string; size: number }) {
  if (!SLIP_TYPES.includes(file.type)) return 'Upload a JPG, PNG, WEBP or PDF file.';
  if (file.size > SLIP_MAX) return 'The file must be 5 MB or smaller.';
  return null;
}
export function expiryFrom(plan: Plan, from: Date) {
  return new Date(from.getTime() + (plan === 'yearly' ? 365 : 30) * 86400000);
}
export function isPremium(subs: { status: string; expires_at: string | null }[], now = new Date()) {
  return subs.some(s => s.status === 'active' && !!s.expires_at && new Date(s.expires_at) > now);
}
