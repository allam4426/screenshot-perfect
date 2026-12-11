import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/signup')({ server: { handlers: {
  POST: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('signup', request, context),
} } });