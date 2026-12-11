import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/watch-history')({ server: { handlers: {
  GET: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('watch-history', request, context),
  POST: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('watch-history', request, context),
} } });