import { createFileRoute } from '@tanstack/react-router';
export const Route = createFileRoute('/api/login')({ server: { handlers: {
  POST: async ({ request, context }) => (await import('@/lib/d1-auth.server')).handleD1('login', request, context),
} } });