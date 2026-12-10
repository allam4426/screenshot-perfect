import { Link } from '@tanstack/react-router';
import { ArrowUpRight, ChevronLeft, ChevronRight, Film, Play, Star } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import type { Movie } from '@/lib/catalog';

export function MovieCard({ movie, badge, progress }: { movie: Movie; badge?: string; progress?: number }) {
  return <article className="poster-card">
    <Link to={progress !== undefined ? '/watch/$id' : '/movie/$id'} params={{ id: movie.id }} className="poster-link" aria-label={progress !== undefined ? `Resume ${movie.title}` : `More about ${movie.title}`}>
      {movie.poster ? <img src={movie.poster} alt={`${movie.title} poster`} className="poster-image" loading="lazy" /> : <div className="poster-image poster-placeholder"><Film className="size-8" /><span>No artwork</span></div>}
      {badge && <span className="poster-badge">{badge}</span>}
      <span className="rating-badge"><Star className="size-2.5 fill-rating text-rating" />{movie.rating.toFixed(1)}</span>
      <span className="poster-overlay"><span className="poster-play"><Play className="size-5 fill-current" /></span></span>
    </Link>
    {progress !== undefined && <progress aria-label="Watch progress" value={progress} max={100} className="h-1 w-full accent-primary" />}
    <Link to="/movie/$id" params={{ id: movie.id }} className="mt-3 block truncate text-xs font-medium hover:text-primary" title={movie.title}>{movie.title}</Link>
    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-muted-foreground"><span>{movie.year || 'TBA'}</span><span className="h-0.5 w-0.5 rounded-full bg-muted-foreground" /><span>{movie.kind === 'series' ? 'TV Series' : movie.genres[0] ?? 'Movie'}</span></div>
  </article>;
}

export function MovieShelf({ title, movies, badge, view = 'movies', progress }: { title: string; movies: Movie[]; badge?: string; view?: 'movies' | 'series' | 'trending' | 'latest' | 'popular'; progress?: Record<string, number> }) {
  const ref = useRef<HTMLDivElement>(null);
  return <section className="movie-shelf">
    <div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold md:text-xl">{title}{title === 'Trending Now' && <ArrowUpRight className="size-4 text-primary" />}</h2><div className="flex items-center gap-2"><Button variant="link" size="sm" asChild className="text-[10px] text-muted-foreground"><Link to={view === 'series' ? '/series' : view === 'trending' ? '/trending' : view === 'latest' ? '/latest' : view === 'popular' ? '/popular' : '/movies'}>View all</Link></Button><div className="hidden gap-1 md:flex"><Button variant="outline" size="icon" className="size-7" aria-label={`Scroll ${title} left`} onClick={() => ref.current?.scrollBy({ left: -600, behavior: 'smooth' })}><ChevronLeft /></Button><Button variant="outline" size="icon" className="size-7" aria-label={`Scroll ${title} right`} onClick={() => ref.current?.scrollBy({ left: 600, behavior: 'smooth' })}><ChevronRight /></Button></div></div></div>
    {movies.length ? <div className="shelf-track" ref={ref}>{movies.map(movie => <MovieCard key={movie.id} movie={movie} {...(badge ? { badge } : {})} {...(progress?.[movie.id] !== undefined ? { progress: progress[movie.id] } : {})} />)}</div> : <p className="py-8 text-sm text-muted-foreground">No titles here yet.</p>}
  </section>;
}
