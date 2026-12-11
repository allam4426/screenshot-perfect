import { afterEach, describe, expect, it, vi } from 'vitest';
import { d1Api } from '@/lib/d1-api';

afterEach(() => vi.unstubAllGlobals());

describe('D1 browser API transport', () => {
  it('sends the session as a Bearer header, not a URL parameter', async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ items: [] }));
    vi.stubGlobal('fetch', fetcher);
    await d1Api('/api/my-list', { token: 'test-session' });
    const args = fetcher.mock.calls[0];
    expect(args?.[0]).toBe('/api/my-list');
    const init = args?.[1] as RequestInit;
    expect(new Headers(init.headers).get('Authorization')).toBe('Bearer test-session');
    expect(init.cache).toBe('no-store');
  });

  it('sends login credentials in a JSON request body', async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ token: 'session' }));
    vi.stubGlobal('fetch', fetcher);
    await d1Api('/api/login', { method: 'POST', body: { email: 'test@example.com', password: 'test-password' } });
    const args = fetcher.mock.calls[0];
    const init = args?.[1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ email: 'test@example.com', password: 'test-password' });
  });

  it('surfaces authorization failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error: 'Session expired' }, { status: 401 })));
    await expect(d1Api('/api/my-list')).rejects.toMatchObject({ status: 401, message: 'Session expired' });
  });

  it('rejects external destinations before transmitting credentials', async () => {
    const fetcher = vi.fn();
    vi.stubGlobal('fetch', fetcher);
    await expect(d1Api('https://other.example/api/login', { token: 'test-session' })).rejects.toThrow();
    expect(fetcher).not.toHaveBeenCalled();
  });
});