import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  externalSignIn: vi.fn(),
  managedSignIn: vi.fn(),
  setSession: vi.fn(),
  createAuth: vi.fn(),
}));
vi.mock('@lovable.dev/cloud-auth-js', () => ({
  createLovableAuth: (config: unknown) => {
    mocks.createAuth(config);
    return { signInWithOAuth: mocks.externalSignIn };
  },
}));
vi.mock('@/integrations/lovable', () => ({ lovable: { auth: { signInWithOAuth: mocks.managedSignIn } } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { setSession: mocks.setSession } } }));

import { EXTERNAL_OAUTH_BROKER, signInWithSocial, usesManagedOAuthProxy } from '@/lib/social-auth';

describe('Social sign-in on external hosting', () => {
  beforeEach(() => {
    mocks.externalSignIn.mockReset();
    mocks.managedSignIn.mockReset();
    mocks.setSession.mockReset();
  });

  it('uses the published broker instead of a missing Vercel proxy', async () => {
    expect(mocks.createAuth).toHaveBeenCalledWith({ oauthBrokerUrl: 'https://flixmoviemv.lovable.app/~oauth/initiate' });
    expect(EXTERNAL_OAUTH_BROKER).toBe('https://flixmoviemv.lovable.app/~oauth/initiate');
    mocks.externalSignIn.mockResolvedValue({ redirected: true, error: null });
    await signInWithSocial('google');
    expect(mocks.externalSignIn).toHaveBeenCalledWith('google', { redirect_uri: window.location.origin });
    expect(mocks.managedSignIn).not.toHaveBeenCalled();
    expect(mocks.setSession).not.toHaveBeenCalled();
  });

  it('preserves the managed proxy on Lovable preview and published hosts', () => {
    expect(usesManagedOAuthProxy('flixmoviemv.lovable.app')).toBe(true);
    expect(usesManagedOAuthProxy('id-preview--example.lovable.app')).toBe(true);
    expect(usesManagedOAuthProxy('flixmovie.vercel.app')).toBe(false);
    expect(usesManagedOAuthProxy('lovable.app.attacker.example')).toBe(false);
  });

  it('sets the returned session and reports session failures', async () => {
    const tokens = { access_token: 'test-access', refresh_token: 'test-refresh' };
    mocks.externalSignIn.mockResolvedValue({ tokens, error: null });
    const error = new Error('Session rejected');
    mocks.setSession.mockResolvedValue({ error });
    expect(await signInWithSocial('google')).toEqual({ error });
    expect(mocks.setSession).toHaveBeenCalledWith(tokens);
  });

  it('does not set a session after a provider error', async () => {
    const error = new Error('Sign-in cancelled');
    mocks.externalSignIn.mockResolvedValue({ error });
    expect(await signInWithSocial('google')).toEqual({ error });
    expect(mocks.setSession).not.toHaveBeenCalled();
  });
});