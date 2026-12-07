import { createFileRoute } from '@tanstack/react-router';
import { AdminPage } from '@/components/flix/admin';
import { catalogOptions, pageHead } from '@/lib/queries';
export const Route = createFileRoute('/admin')({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogOptions),
  head: () => ({ ...pageHead('Manage movies', 'Add, edit and remove Flix movie titles.'), meta: [...pageHead('Manage movies', 'Add, edit and remove Flix movie titles.').meta, { name: 'robots', content: 'noindex' }] }),
  component: AdminPage,
});
