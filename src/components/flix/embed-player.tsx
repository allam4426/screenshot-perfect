import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Loader2, RotateCcw, SkipForward, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { episodeEmbedUrl, movieEmbedUrl, nextEpisode } from '@/lib/binge';
import type { Movie } from '@/lib/catalog';
import { getEpisodes, getSeasons } from '@/lib/tmdb.functions';
import { readPlayerTime } from '@/lib/progress';
import { supabase } from '@/integrations/supabase/client';
import { useFlix } from './context';

const LOAD_TIMEOUT_MS = 20000;

export function EmbedPlayer({ movie, tmdbId }: { movie: Movie; tmdbId: number }) {
  const series = movie.kind === 'series';
  const { user, history, refreshUserData } = useFlix();
  const saved = history.find(h => h.movie_id === movie.id);
  const [season, setSeason] = useState(saved?.season ?? 1), [episode, setEpisode] = useState(saved?.episode ?? 1);
  const resumedFrom = useRef(saved && (!series || (saved.season === season && saved.episode === episode)) ? saved.position : 0);
  const seasons = useQuery({ queryKey: ['tmdb-seasons', tmdbId], queryFn: () => getSeasons({ data: { tmdb_id: tmdbId } }), enabled: series, staleTime: 3600_000 });
  const episodes = useQuery({ queryKey: ['tmdb-episodes', tmdbId, season], queryFn: () => getEpisodes({ data: { tmdb_id: tmdbId, season } }), enabled: series, staleTime: 3600_000 });
  useEffect(() => { const first = seasons.data?.[0]; if (first && !seasons.data?.some(s => s.number === season)) { setSeason(first.number); setEpisode(1); } }, [seasons.data]);
  const [resumeNote] = useState(() => saved && saved.position > 60 ? `Resuming${series ? ` S${saved.season ?? 1} · E${saved.episode ?? 1}` : ''} — you left off around ${Math.floor(saved.position / 60)} min` : '');
  const url = series ? episodeEmbedUrl(tmdbId, season, episode) : movieEmbedUrl(tmdbId);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading'), [attempt, setAttempt] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    setState('loading');
    timer.current = setTimeout(() => setState(s => (s === 'loading' ? 'error' : s)), LOAD_TIMEOUT_MS);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [url, attempt]);
  // Progress: use the provider's time events when sent, otherwise count time watched on this page.
  const pos = useRef(0), dur = useRef(0), fromPlayer = useRef(false);
  useEffect(() => {
    pos.current = resumedFrom.current; dur.current = Math.max(60, (movie.runtime || (series ? 45 : 120)) * 60); fromPlayer.current = false;
    resumedFrom.current = 0;
  }, [url]);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { const t = readPlayerTime(e.data); if (t) { fromPlayer.current = true; pos.current = t.position; dur.current = t.duration; } };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  useEffect(() => {
    if (!user || state !== 'ready' || movie.id.startsWith('tmdb-')) return;
    const save = async () => {
      if (pos.current <= 0) return;
      await supabase.from('watch_history').upsert({ user_id: user.id, movie_id: movie.id, episode_id: null, season: series ? season : null, episode: series ? episode : null, position: Math.min(pos.current, dur.current), duration: dur.current, updated_at: new Date().toISOString() }, { onConflict: 'user_id,movie_id' });
    };
    const tick = setInterval(() => { if (!fromPlayer.current && document.visibilityState === 'visible') pos.current += 5; }, 5000);
    const saver = setInterval(() => void save(), 15000);
    return () => { clearInterval(tick); clearInterval(saver); void save().then(refreshUserData); };
  }, [user?.id, state, url]);
  const next = series && seasons.data ? nextEpisode(seasons.data, { season, episode }) : null;
  const seriesUnavailable = series && seasons.isSuccess && seasons.data.length === 0;
  return <main className="page-width pt-24 pb-12 md:pt-28">
    <Button variant="ghost" asChild className="mb-5 pl-0"><Link to="/movie/$id" params={{ id: movie.id }}><ArrowLeft />Back to {movie.title}</Link></Button>
    <h1 className="mb-5 text-2xl font-semibold">{movie.title}{series && !seriesUnavailable && <span className="ml-3 text-base font-normal text-muted-foreground">S{season} · E{episode}</span>}</h1>
    {resumeNote && <p className="mb-3 text-sm text-muted-foreground">{resumeNote}</p>}
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {seriesUnavailable || seasons.isError ? null : state !== 'error' && <iframe key={`${url}-${attempt}`} src={url} title={`${movie.title} player`} className="absolute inset-0 size-full border-0" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="origin" onLoad={() => { if (timer.current) clearTimeout(timer.current); setState('ready'); }} />}
      {state === 'loading' && !seriesUnavailable && !seasons.isError && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80" role="status"><Loader2 className="size-10 animate-spin text-primary" /><p className="text-sm text-muted-foreground">Loading player…</p></div>}
      {(state === 'error' || seriesUnavailable || seasons.isError) && <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center" role="alert"><TriangleAlert className="size-10 text-primary" /><h2 className="text-xl">This title isn’t available right now</h2><p className="max-w-sm text-sm text-muted-foreground">The player couldn’t be loaded. Check your connection and try again.</p><Button onClick={() => { void seasons.refetch(); setAttempt(a => a + 1); }}><RotateCcw />Retry</Button></div>}
    </div>
    {state === 'ready' && <p className="mt-3 text-xs text-muted-foreground">If the video doesn’t start, this title may not be available from the provider. <button className="underline" onClick={() => setAttempt(a => a + 1)}>Retry</button></p>}
    {series && seasons.data && seasons.data.length > 0 && <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Season" value={season} onChange={e => { setSeason(Number(e.target.value)); setEpisode(1); }}>{seasons.data.map(s => <option key={s.number} value={s.number}>{s.name || `Season ${s.number}`}</option>)}</select>
        {next && <Button className="ml-auto" onClick={() => { setSeason(next.season); setEpisode(next.episode); }}><SkipForward />Next episode</Button>}
      </div>
      {episodes.isLoading ? <div className="h-40 animate-pulse bg-secondary" /> : <div className="grid gap-2">{(episodes.data ?? []).map(e => <Button key={e.number} variant={episode === e.number ? 'secondary' : 'ghost'} className="h-auto justify-start whitespace-normal py-2 text-left" onClick={() => setEpisode(e.number)}>Episode {e.number} · {e.title}</Button>)}</div>}
    </section>}
  </main>;
}
