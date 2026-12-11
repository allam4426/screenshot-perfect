import { d1Api } from './d1-api';
export type D1User = { id: number; email: string };
export type D1Login = { user: D1User; token: string; expires_at: string };
const STORAGE_KEY = 'flix-d1-session';
export function sessionToken(): string | null { return localStorage.getItem(STORAGE_KEY); }
export function saveSession(token: string | null) {
  if (token) localStorage.setItem(STORAGE_KEY, token);
  else localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('flix-session-changed'));
}
export async function d1SignIn(mode: 'login' | 'signup', email: string, password: string) {
  const result = await d1Api<D1Login>(`/api/${mode}`, { method: 'POST', body: { email, password } });
  saveSession(result.token);
  return result;
}
export async function d1SignOut() {
  const token = sessionToken();
  if (token) await d1Api('/api/session', { method: 'DELETE', token });
  saveSession(null);
}