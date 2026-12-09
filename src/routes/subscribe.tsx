import { createFileRoute } from '@tanstack/react-router';
import { SubscribePage } from '@/components/flix/subscribe';
import { pageHead } from '@/lib/queries';
export const Route = createFileRoute('/subscribe')({ head: () => pageHead('Flix Premium', 'Subscribe to Flix Premium by bank transfer.'), component: SubscribePage });
