import { mapTmdbSummary, TMDB_GENRES, type TmdbBrowseInput, type TmdbKind, type TmdbPage, type TmdbSummary } from './tmdb-catalog';

const GATEWAY_URL = 'https://connector-gateway.lovable.dev/udc_tmdb/3';
const DIRECT_URL = 'https://api.themoviedb.org/3';
export const IMG = 'https://image.tmdb.org/t/p';
export type TmdbAccess = { lovableKey: string | undefined; tmdbKey: string | undefined; directKey: string | undefined };

export async function tmdb<T>(path: string, params: Record<string, string> = {}, access?: TmdbAccess): Promise<T> {
  const lovableKey = access?.lovableKey ?? process.env['LOVABLE_API_KEY'];
  const connectionKey = access?.tmdbKey ?? process.env['UDC_TMDB_API_KEY'];
  const directKey = access?.directKey ?? process.env['TMDB_API_KEY'];
  const useGateway = Boolean(lovableKey && connectionKey);
  if (!useGateway && !directKey) throw new Error('TMDB is not connected.');
  const base = useGateway ? GATEWAY_URL : DIRECT_URL;
  const headers = useGateway
    ? { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': connectionKey ?? '' }
    : { Authorization: `Bearer ${directKey}`, accept: 'application/json' };
  const res = await fetch(`${base}${path}?${new URLSearchParams(params)}`, { headers, redirect: 'manual' });
  if (!res.ok) {
    console.error(`TMDB request failed [${res.status}]: ${await res.text()}`);
    throw new Error('TMDB could not be reached. Please try again.');
  }
  return (await res.json()) as T;
}

type Raw = {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  genres?: { name: string }[];
  runtime?: number;
  episode_run_time?: number[];
  original_language?: string;
  spoken_languages?: { english_name: string; iso_639_1: string }[];
  credits?: { cast: { name: string }[]; crew: { job: string; name: string }[] };
  created_by?: { name: string }[];
  videos?: { results: { site: string; type: string; key: string }[] };
  seasons?: { season_number: number; episode_count: number; name: string }[];
};
export type TmdbTitle = {
  tmdb_id: number;
  kind: TmdbKind;
  title: string;
  release_date: string | null;
  year: number;
  poster: string;
  backdrop: string;
  overview: string;
  rating: number;
  genres: string[];
  runtime: number;
  language: string;
  cast_members: string[];
  director: string;
  trailer: string | null;
};

export function mapTitle(raw: Raw, kind: TmdbKind): TmdbTitle {
  const date = (kind === 'movie' ? raw.release_date : raw.first_air_date) || null;
  const lang = raw.spoken_languages?.find(item => item.iso_639_1 === raw.original_language)?.english_name ?? raw.spoken_languages?.[0]?.english_name ?? 'English';
  const video = raw.videos?.results.find(item => item.site === 'YouTube' && item.type === 'Trailer') ?? raw.videos?.results.find(item => item.site === 'YouTube');
  return {
    tmdb_id: raw.id,
    kind,
    title: raw.title ?? raw.name ?? 'Untitled',
    release_date: date,
    year: date ? Number(date.slice(0, 4)) : new Date().getFullYear(),
    poster: raw.poster_path ? `${IMG}/w500${raw.poster_path}` : '',
    backdrop: raw.backdrop_path ? `${IMG}/original${raw.backdrop_path}` : '',
    overview: raw.overview ?? '',
    rating: Math.round((raw.vote_average ?? 0) * 10) / 10,
    genres: raw.genres?.map(genre => genre.name) ?? [],
    runtime: raw.runtime ?? raw.episode_run_time?.[0] ?? 0,
    language: lang,
    cast_members: raw.credits?.cast.slice(0, 6).map(person => person.name) ?? [],
    director: kind === 'movie' ? raw.credits?.crew.find(person => person.job === 'Director')?.name ?? '' : raw.created_by?.map(person => person.name).join(', ') ?? '',
    trailer: video ? `https://www.youtube.com/embed/${video.key}` : null,
  };
}

export async function fetchTitle(tmdbId: number, kind: TmdbKind, access?: TmdbAccess) {
  return mapTitle(await tmdb<Raw>(`/${kind === 'movie' ? 'movie' : 'tv'}/${tmdbId}`, { append_to_response: 'credits,videos' }, access), kind);
}

export async function fetchCatalogPage(input: TmdbBrowseInput, access?: TmdbAccess): Promise<TmdbPage> {
  const kind: TmdbKind = input.mode === 'series' ? 'series' : 'movie';
  const media = kind === 'movie' ? 'movie' : 'tv';
  const params: Record<string, string> = { page: String(input.page), include_adult: 'false', language: 'en-US' };
  let path = `/discover/${media}`;
  if (input.query) {
    path = `/search/${media}`;
    params['query'] = input.query;
  } else if (input.mode === 'trending') {
    path = `/trending/${media}/week`;
  } else {
    params['sort_by'] = input.mode === 'latest'
      ? kind === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc'
      : 'popularity.desc';
    if (input.genre) {
      const genre = TMDB_GENRES.find(item => item.name === input.genre);
      if (genre) params['with_genres'] = String(kind === 'movie' ? genre.movieId : genre.tvId);
    }
    if (input.year) params[kind === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = input.year;
    if (input.rating) params['vote_average.gte'] = input.rating;
    if (input.language) params['with_original_language'] = input.language;
    if (input.mode === 'latest') {
      const today = new Date().toISOString().slice(0, 10);
      params[kind === 'movie' ? 'release_date.lte' : 'first_air_date.lte'] = today;
    }
  }
  const result = await tmdb<{ results: TmdbSummary[]; page: number; total_pages: number; total_results: number }>(path, params, access);
  return {
    results: result.results.map(item => mapTmdbSummary(item, kind)),
    page: result.page,
    totalPages: result.total_pages,
    totalResults: result.total_results,
  };
}

export async function fetchSeasons(tmdbId: number, access?: TmdbAccess) {
  const result = await tmdb<Raw>(`/tv/${tmdbId}`, {}, access);
  return (result.seasons ?? []).filter(season => season.season_number > 0 && season.episode_count > 0).map(season => ({ number: season.season_number, name: season.name, episodes: season.episode_count }));
}

export async function fetchSeasonEpisodes(tmdbId: number, season: number, access?: TmdbAccess) {
  const result = await tmdb<{ episodes: { episode_number: number; name: string; overview: string; runtime: number | null; still_path: string | null }[] }>(`/tv/${tmdbId}/season/${season}`, {}, access);
  return result.episodes.map(episode => ({ number: episode.episode_number, title: episode.name, overview: episode.overview, runtime: episode.runtime ?? 0, still: episode.still_path ? `${IMG}/w300${episode.still_path}` : '' }));
}
