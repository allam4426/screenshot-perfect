import { createLovableAuth, type OAuthProvider } from '@lovable.dev/cloud-auth-js';
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';

// External hosts do not serve the managed /~oauth proxy. Keep the SDK's
// state validation, popup handling, and same-origin return URL unchanged.
export const EXTERNAL_OAUTH_BROKER = 'https://flixmoviemv.lovable.app/~oauth/initiate';
const externalAuth = createLovableAuth({ oauthBrokerUrl: EXTERNAL_OAUTH_BROKER });

export function usesManagedOAuthProxy(hostname: string) {
  return hostname === 'lovable.app' || hostname.endsWith('.lovable.app');
}

export async function signInWithSocial(provider: OAuthProvider) {
  const options = { redirect_uri: window.location.origin };
  if (usesManagedOAuthProxy(window.location.hostname)) {
    return lovable.auth.signInWithOAuth(provider, options);
  }

  const result = await externalAuth.signInWithOAuth(provider, options);
  if (result.error || result.redirected) return result;

  const { error } = await supabase.auth.setSession(result.tokens);
  if (error) return { error };
  return result;
}