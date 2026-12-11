import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/session')({ server: { handlers: {
  GET: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('session', request, context),
  DELETE: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('logout', request, context),
} } });