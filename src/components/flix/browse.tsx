import { useEffect, useState } from 'react';
import { useInfiniteQuery, useSuspenseQuery } from '@tanstack/react-query';
import { Bookmark, Film, Loader2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { catalogOptions } from '@/lib/queries';
import { filterMovies } from '@/lib/catalog';
import { browseTmdb } from '@/lib/tmdb.functions';
import { nextTmdbPage, TMDB_GENRES, TMDB_LANGUAGES } from '@/lib/tmdb-catalog';
import { MovieCard } from './movie-card';
import { useFlix } from './context';

const YEARS = Array.from({ length: 127 }, (_, index) => 2026 - index);

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), 350);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}

export function BrowsePage({ mode, title }: { mode: 'movies' | 'series' | 'latest' | 'popular' | 'trending' | 'search' | 'list' | 'categories' | 'languages'; title: string }) {
  const { data: movies } = useSuspenseQuery(catalogOptions);
  const { user, list, openAuth } = useFlix();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');
  const [language, setLanguage] = useState('');
  const debouncedQuery = useDebounced(query.trim());
  const apiMode = mode === 'list' ? 'movies' : mode;
  const remote = useInfiniteQuery({
    queryKey: ['tmdb-catalog', apiMode, debouncedQuery, genre, year, rating, language],
    queryFn: ({ pageParam }) => browseTmdb({ data: { mode: apiMode, query: debouncedQuery, genre, year, rating, language, page: pageParam } }),
    initialPageParam: 1,
    getNextPageParam: lastPage => nextTmdbPage(lastPage.page, lastPage.totalPages),
    enabled: mode !== 'list',
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const reset = () => { setQuery(''); setGenre(''); setYear(''); setRating(''); setLanguage(''); };
  const languageName = TMDB_LANGUAGES.find(item => item.code === language)?.name ?? language;
  let items = mode === 'list'
    ? filterMovies(movies, { query, genre, year, rating, language: languageName }).filter(movie => list.includes(movie.id))
    : (remote.data?.pages ?? []).flatMap(page => page.results).map(remoteMovie => {
        const local = movies.find(movie => movie.tmdb_id === remoteMovie.tmdb_id && movie.kind === remoteMovie.kind);
        return local ? { ...local, poster: remoteMovie.poster || local.poster, backdrop: remoteMovie.backdrop || local.backdrop } : remoteMovie;
      });
  if (mode !== 'list') items = filterMovies(items, { genre, year, rating, language: languageName });
  items = items.filter((movie, index) => items.findIndex(item => item.id === movie.id) === index);
  const total = mode === 'list' ? items.length : remote.data?.pages[0]?.totalResults ?? 0;

  return <main className="page-width min-h-[70vh] pb-10 pt-28 md:pt-36">
    <p className="featured-label text-muted-foreground">YOUR NEXT GREAT STORY</p>
    <div className="mt-3 mb-7 flex flex-wrap items-end justify-between gap-3">
      <h1 className="text-3xl font-semibold md:text-4xl">{title}</h1>
      <p className="text-xs text-muted-foreground">{mode !== 'list' && remote.isPending ? 'Loading TMDB catalogue…' : `${total.toLocaleString()} titles`}</p>
    </div>
    {mode === 'list' && !user ? <div className="py-20 text-center">
      <Bookmark className="mx-auto mb-5 size-10 text-muted-foreground" />
      <h2 className="text-xl">Keep the stories you love.</h2>
      <Button className="mt-5" onClick={openAuth}>Sign in to My List</Button>
    </div> : <>
      <div className="relative mb-6">
        <Search className="absolute left-4 top-3.5 size-4 text-muted-foreground" />
        <input autoFocus={mode === 'search'} value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the full TMDB catalogue" aria-label="Search titles" className="h-12 w-full pl-11" />
      </div>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <SlidersHorizontal className="mr-1 hidden size-4 text-muted-foreground md:block" />
        <select className="min-w-0 flex-1 text-xs md:flex-none" aria-label="Genre" value={genre} onChange={event => setGenre(event.target.value)}>
          <option value="">All genres</option>
          {TMDB_GENRES.map(item => <option key={item.name}>{item.name}</option>)}
        </select>
        <select className="min-w-0 flex-1 text-xs md:flex-none" aria-label="Release year" value={year} onChange={event => setYear(event.target.value)}>
          <option value="">All years</option>
          {YEARS.map(item => <option key={item}>{item}</option>)}
        </select>
        <select className="min-w-0 flex-1 text-xs md:flex-none" aria-label="Rating" value={rating} onChange={event => setRating(event.target.value)}>
          <option value="">Any rating</option><option value="7">7+ rating</option><option value="8">8+ rating</option><option value="9">9+ rating</option>
        </select>
        <select className="min-w-0 flex-1 text-xs md:flex-none" aria-label="Language" value={language} onChange={event => setLanguage(event.target.value)}>
          <option value="">All languages</option>
          {TMDB_LANGUAGES.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        <Button variant="ghost" size="sm" onClick={reset}>Reset</Button>
      </div>
      {mode === 'categories' && <div className="mb-8 flex flex-wrap gap-2">
        {TMDB_GENRES.map(item => <Button key={item.name} variant={genre === item.name ? 'default' : 'outline'} onClick={() => setGenre(genre === item.name ? '' : item.name)}>{item.name}</Button>)}
      </div>}
      {mode !== 'list' && remote.isPending ? <div className="catalog-grid" aria-label="Loading titles">{Array.from({ length: 12 }, (_, index) => <div key={index} className="aspect-[2/3] animate-pulse rounded-md bg-secondary" />)}</div>
        : mode !== 'list' && remote.isError ? <div className="py-20 text-center" role="alert">
          <Film className="mx-auto mb-4 size-10 text-muted-foreground" />
          <h2 className="text-lg">The TMDB catalogue couldn’t be loaded.</h2>
          <p className="mt-2 text-sm text-muted-foreground">Check your connection and try again.</p>
          <Button className="mt-5" onClick={() => void remote.refetch()}><RotateCcw />Retry</Button>
        </div>
        : items.length ? <div className="catalog-grid">{items.map(movie => <MovieCard key={movie.id} movie={movie} />)}</div>
        : <div className="py-20 text-center">
          <Film className="mx-auto mb-4 size-10 text-muted-foreground" />
          <h2 className="text-lg">{mode === 'list' ? 'Your list is waiting for its first story.' : 'No matching titles.'}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{mode === 'list' ? 'Save a movie from its details page.' : 'Try a different title or reset your filters.'}</p>
        </div>}
      {mode !== 'list' && remote.hasNextPage && <div className="mt-10 flex justify-center">
        <Button size="lg" variant="secondary" disabled={remote.isFetchingNextPage} onClick={() => void remote.fetchNextPage()}>
          {remote.isFetchingNextPage ? <Loader2 className="animate-spin" /> : null}
          {remote.isFetchingNextPage ? 'Loading more…' : 'Load more titles'}
        </Button>
      </div>}
      {mode !== 'list' && !remote.hasNextPage && items.length > 0 && <p className="mt-10 text-center text-xs text-muted-foreground">You’ve reached the end of these TMDB results.</p>}
    </>}
  </main>;
}
