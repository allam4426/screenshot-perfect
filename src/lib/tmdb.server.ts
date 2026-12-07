const GATEWAY_URL = 'https://connector-gateway.lovable.dev/udc_tmdb/3';
export const IMG = 'https://image.tmdb.org/t/p';
export async function tmdb<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const lovableKey = process.env['LOVABLE_API_KEY'], tmdbKey = process.env['UDC_TMDB_API_KEY'];
  if (!lovableKey || !tmdbKey) throw new Error('TMDB is not connected.');
  const res = await fetch(`${GATEWAY_URL}${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': tmdbKey } });
  if (!res.ok) { console.error(`TMDB request failed [${res.status}]: ${await res.text()}`); throw new Error('TMDB could not be reached. Please try again.'); }
  return (await res.json()) as T;
}
type Raw = { id: number; title?: string; name?: string; release_date?: string; first_air_date?: string; poster_path?: string | null; backdrop_path?: string | null; overview?: string; vote_average?: number; genres?: { name: string }[]; runtime?: number; episode_run_time?: number[]; original_language?: string; spoken_languages?: { english_name: string; iso_639_1: string }[]; credits?: { cast: { name: string }[]; crew: { job: string; name: string }[] }; created_by?: { name: string }[]; videos?: { results: { site: string; type: string; key: string }[] }; seasons?: { season_number: number; episode_count: number; name: string }[] };
export type TmdbTitle = { tmdb_id: number; kind: 'movie' | 'series'; title: string; release_date: string | null; year: number; poster: string; backdrop: string; overview: string; rating: number; genres: string[]; runtime: number; language: string; cast_members: string[]; director: string; trailer: string | null };
export function mapTitle(r: Raw, kind: 'movie' | 'series'): TmdbTitle {
  const date = (kind === 'movie' ? r.release_date : r.first_air_date) || null;
  const lang = r.spoken_languages?.find(l => l.iso_639_1 === r.original_language)?.english_name ?? r.spoken_languages?.[0]?.english_name ?? 'English';
  const video = r.videos?.results.find(v => v.site === 'YouTube' && v.type === 'Trailer') ?? r.videos?.results.find(v => v.site === 'YouTube');
  return { tmdb_id: r.id, kind, title: r.title ?? r.name ?? 'Untitled', release_date: date, year: date ? Number(date.slice(0, 4)) : new Date().getFullYear(), poster: r.poster_path ? `${IMG}/w500${r.poster_path}` : '', backdrop: r.backdrop_path ? `${IMG}/original${r.backdrop_path}` : '', overview: r.overview ?? '', rating: Math.round((r.vote_average ?? 0) * 10) / 10, genres: r.genres?.map(g => g.name) ?? [], runtime: r.runtime ?? r.episode_run_time?.[0] ?? 0, language: lang, cast_members: r.credits?.cast.slice(0, 6).map(c => c.name) ?? [], director: kind === 'movie' ? r.credits?.crew.find(c => c.job === 'Director')?.name ?? '' : r.created_by?.map(c => c.name).join(', ') ?? '', trailer: video ? `https://www.youtube.com/embed/${video.key}` : null };
}
export async function fetchTitle(tmdbId: number, kind: 'movie' | 'series') { return mapTitle(await tmdb<Raw>(`/${kind === 'movie' ? 'movie' : 'tv'}/${tmdbId}`, { append_to_response: 'credits,videos' }), kind); }
export async function fetchSeasons(tmdbId: number) {
  const r = await tmdb<Raw>(`/tv/${tmdbId}`);
  return (r.seasons ?? []).filter(s => s.season_number > 0 && s.episode_count > 0).map(s => ({ number: s.season_number, name: s.name, episodes: s.episode_count }));
}
export async function fetchSeasonEpisodes(tmdbId: number, season: number) {
  const r = await tmdb<{ episodes: { episode_number: number; name: string; overview: string; runtime: number | null; still_path: string | null }[] }>(`/tv/${tmdbId}/season/${season}`);
  return r.episodes.map(e => ({ number: e.episode_number, title: e.name, overview: e.overview, runtime: e.runtime ?? 0, still: e.still_path ? `${IMG}/w300${e.still_path}` : '' }));
}
