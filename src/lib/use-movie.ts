import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { catalogOptions } from '@/lib/queries';
import { getTmdbTitle } from '@/lib/tmdb.functions';
import { parseRemoteMovieId } from '@/lib/tmdb-catalog';

export function useMovie(id: string) {
  const { data: movies } = useSuspenseQuery(catalogOptions);
  const local = movies.find(movie => movie.id === id);
  const remote = parseRemoteMovieId(id);
  const query = useQuery({
    queryKey: ['tmdb-title', remote?.kind, remote?.tmdbId],
    queryFn: () => {
      if (!remote) throw new Error('This title is not in the TMDB catalogue.');
      return getTmdbTitle({ data: { kind: remote.kind, tmdb_id: remote.tmdbId } });
    },
    enabled: !local && Boolean(remote),
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
  return {
    movie: local ?? query.data,
    movies,
    isLoading: !local && Boolean(remote) && query.isPending,
    isError: !local && Boolean(remote) && query.isError,
  };
}
