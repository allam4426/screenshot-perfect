import type { Movie } from './catalog';

export type TmdbKind = 'movie' | 'series';
export type TmdbBrowseMode = 'movies' | 'series' | 'latest' | 'popular' | 'trending' | 'search' | 'categories' | 'languages';
export type TmdbBrowseInput = {
  mode: TmdbBrowseMode;
  query: string;
  genre: string;
  year: string;
  rating: string;
  language: string;
  page: number;
};
export type TmdbPage = { results: Movie[]; page: number; totalPages: number; totalResults: number };
export type TmdbSummary = {
  id: number;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  genre_ids?: number[];
  original_language?: string;
};

export const TMDB_GENRES = [
  { name: 'Action', movieId: 28, tvId: 10759 },
  { name: 'Adventure', movieId: 12, tvId: 10759 },
  { name: 'Animation', movieId: 16, tvId: 16 },
  { name: 'Comedy', movieId: 35, tvId: 35 },
  { name: 'Crime', movieId: 80, tvId: 80 },
  { name: 'Documentary', movieId: 99, tvId: 99 },
  { name: 'Drama', movieId: 18, tvId: 18 },
  { name: 'Family', movieId: 10751, tvId: 10751 },
  { name: 'Fantasy', movieId: 14, tvId: 10765 },
  { name: 'History', movieId: 36, tvId: 36 },
  { name: 'Horror', movieId: 27, tvId: 27 },
  { name: 'Music', movieId: 10402, tvId: 10402 },
  { name: 'Mystery', movieId: 9648, tvId: 9648 },
  { name: 'Romance', movieId: 10749, tvId: 10749 },
  { name: 'Sci-Fi', movieId: 878, tvId: 10765 },
  { name: 'Thriller', movieId: 53, tvId: 53 },
  { name: 'War', movieId: 10752, tvId: 10768 },
  { name: 'Western', movieId: 37, tvId: 37 },
] as const;

export const TMDB_LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'Arabic' },
  { code: 'zh', name: 'Chinese' },
  { code: 'dv', name: 'Dhivehi' },
  { code: 'nl', name: 'Dutch' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'it', name: 'Italian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'es', name: 'Spanish' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'th', name: 'Thai' },
  { code: 'tr', name: 'Turkish' },
] as const;

export function remoteMovieId(kind: TmdbKind, tmdbId: number) {
  return `tmdb-${kind}-${tmdbId}`;
}

export function parseRemoteMovieId(id: string): { kind: TmdbKind; tmdbId: number } | null {
  const match = /^tmdb-(movie|series)-(\d+)$/.exec(id);
  if (!match) return null;
  const tmdbId = Number(match[2]);
  return Number.isSafeInteger(tmdbId) && tmdbId > 0 ? { kind: match[1] === 'movie' ? 'movie' : 'series', tmdbId } : null;
}

export function mapTmdbSummary(raw: TmdbSummary, kind: TmdbKind): Movie {
  const date = (kind === 'movie' ? raw.release_date : raw.first_air_date) || null;
  const language = TMDB_LANGUAGES.find(item => item.code === raw.original_language)?.name ?? (raw.original_language ? raw.original_language.toUpperCase() : 'Unknown');
  return {
    id: remoteMovieId(kind, raw.id),
    title: raw.title ?? raw.name ?? 'Untitled',
    year: date ? Number(date.slice(0, 4)) : 0,
    rating: Math.round((raw.vote_average ?? 0) * 10) / 10,
    genres: (raw.genre_ids ?? []).flatMap(id => {
      const name = TMDB_GENRES.find(genre => (kind === 'movie' ? genre.movieId : genre.tvId) === id)?.name;
      return name ? [name] : [];
    }),
    runtime: 0,
    language,
    kind,
    poster: raw.poster_path ? `https://image.tmdb.org/t/p/w500${raw.poster_path}` : '',
    backdrop: raw.backdrop_path ? `https://image.tmdb.org/t/p/w1280${raw.backdrop_path}` : '',
    overview: raw.overview ?? '',
    cast: [],
    director: '',
    featured: false,
    trending: false,
    tmdb_id: raw.id,
    trailer: null,
    release_date: date,
  };
}

/** TMDB exposes at most 500 result pages, even when more matches exist. */
export function nextTmdbPage(page: number, totalPages: number): number | null {
  return page < Math.min(totalPages, 500) ? page + 1 : null;
}
