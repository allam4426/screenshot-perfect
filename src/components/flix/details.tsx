import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Check, Film, Play, Plus, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { timeLabel } from '@/lib/catalog';
import { useMovie } from '@/lib/use-movie';
import { useFlix } from './context';
import { MovieShelf } from './movie-card';

export function DetailsPage({ id }: { id: string }) {
  const { movie, movies, isLoading, isError } = useMovie(id);
  const { list, toggleList } = useFlix();
  const [trailer, setTrailer] = useState(false);
  if (isLoading) return <main className="page-width pt-28 md:pt-36"><div className="aspect-video animate-pulse bg-secondary" /></main>;
  if (!movie) return <main className="page-width pt-40"><h1 className="text-3xl">{isError ? 'This title could not be loaded' : 'Movie not found'}</h1><Button asChild className="mt-6"><Link to="/movies">Browse movies</Link></Button></main>;
  const remote = movie.id.startsWith('tmdb-');
  return <main>
    <section className="relative overflow-hidden pb-12 pt-28 md:pt-36">
      {movie.backdrop && <img className="detail-backdrop" src={movie.backdrop} alt="" />}
      <div className="page-width relative">
        <Button asChild variant="ghost" className="mb-8 pl-0 text-muted-foreground"><Link to="/movies"><ArrowLeft />Back to browse</Link></Button>
        <div className="flex flex-col gap-8 md:flex-row md:gap-12">
          {movie.poster ? <img className="hidden w-60 self-start rounded-md md:block" src={movie.poster} alt={`${movie.title} poster`} /> : <div className="poster-placeholder hidden aspect-[2/3] w-60 self-start rounded-md md:flex"><Film /></div>}
          <div className="max-w-2xl">
            <span className="featured-label">{movie.kind === 'series' ? 'TV SERIES' : 'FEATURE FILM'}</span>
            <h1 className="mt-5 text-4xl font-semibold md:text-5xl">{movie.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1 text-rating"><Star className="size-4 fill-rating" />{movie.rating.toFixed(1)} TMDB</span>
              {movie.year > 0 && <span>{movie.year}</span>}
              {movie.runtime > 0 && <span>{timeLabel(movie.runtime)}</span>}
              <span>{movie.language}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">{movie.genres.map(genre => <span key={genre} className="border border-border px-3 py-1 text-xs text-muted-foreground">{genre}</span>)}</div>
            <p className="mt-6 leading-relaxed text-muted-foreground">{movie.overview || 'No overview is available for this title yet.'}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/watch/$id" params={{ id }}><Play className="fill-current" />Watch Now</Link></Button>
              {!remote && <Button variant="secondary" size="lg" onClick={() => toggleList(id)}>{list.includes(id) ? <Check /> : <Plus />}{list.includes(id) ? 'In My List' : 'Add to My List'}</Button>}
              {movie.trailer && <Button variant="outline" size="lg" onClick={() => setTrailer(true)}>Watch trailer</Button>}
            </div>
            <dl className="mt-8 grid grid-cols-[70px_1fr] gap-x-5 gap-y-3 text-sm"><dt className="text-muted-foreground">Director</dt><dd>{movie.director || 'Not available'}</dd><dt className="text-muted-foreground">Cast</dt><dd>{movie.cast.join(', ') || 'Not available'}</dd></dl>
          </div>
        </div>
      </div>
    </section>
    <div className="page-width mt-8"><MovieShelf title="More Like This" movies={movies.filter(item => item.id !== id && item.genres.some(genre => movie.genres.includes(genre)))} /></div>
    {trailer && movie.trailer && <div className="dialog-backdrop" onClick={() => setTrailer(false)}><div className="relative w-full max-w-5xl" onClick={event => event.stopPropagation()}><Button variant="secondary" size="icon" className="absolute -top-12 right-0" aria-label="Close trailer" onClick={() => setTrailer(false)}><X /></Button><iframe src={movie.trailer} title={`${movie.title} trailer`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="aspect-video w-full border-0" /></div></div>}
  </main>;
}
