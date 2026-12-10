import { createFileRoute, Link } from '@tanstack/react-router';
import { DetailsPage } from '@/components/flix/details';
import { Button } from '@/components/ui/button';
import { catalogOptions, pageHead, tmdbTitleOptions } from '@/lib/queries';
import { parseRemoteMovieId } from '@/lib/tmdb-catalog';

export const Route = createFileRoute('/movie/$id')({
  loader: async ({ context, params }) => {
    const movies = await context.queryClient.ensureQueryData(catalogOptions);
    const reference = parseRemoteMovieId(params.id);
    const remote = !movies.some(movie => movie.id === params.id) && reference
      ? await context.queryClient.ensureQueryData(tmdbTitleOptions(reference.kind, reference.tmdbId))
      : null;
    return { movies, remote };
  },
  head: ({ loaderData, params }) => {
    const movie = loaderData?.movies.find(item => item.id === params.id) ?? loaderData?.remote;
    return pageHead(movie?.title ?? 'Movie details', movie?.overview ?? 'Explore movie details on Flix movie.', movie?.backdrop);
  },
  errorComponent: () => <main className="page-width pt-32"><h1 className="text-2xl">This title could not be loaded.</h1><Button asChild className="mt-5"><Link to="/movies">Browse movies</Link></Button></main>,
  component: Page,
});
function Page() { const { id } = Route.useParams(); return <DetailsPage id={id} />; }
