import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/my-list')({ server: { handlers: {
  GET: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('my-list', request, context),
  POST: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('my-list', request, context),
  DELETE: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('my-list', request, context),
} } });