import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from '@/components/flix/home';
import { catalogOptions, pageHead } from '@/lib/queries';
export const Route = createFileRoute("/")({
  loader: ({context})=>context.queryClient.ensureQueryData(catalogOptions),
  head:()=>pageHead('Movies, series & more','Discover trending movies, unforgettable series, and your next favorite story on Flix movie.'),
  component: HomePage,
});
