import { describe, expect, it } from 'vitest';
import { mapTmdbSummary, nextTmdbPage, parseRemoteMovieId, remoteMovieId } from '@/lib/tmdb-catalog';

describe('TMDB catalogue', () => {
  it('round-trips remote movie and series IDs', () => {
    expect(parseRemoteMovieId(remoteMovieId('movie', 550))).toEqual({ kind: 'movie', tmdbId: 550 });
    expect(parseRemoteMovieId(remoteMovieId('series', 66732))).toEqual({ kind: 'series', tmdbId: 66732 });
    expect(parseRemoteMovieId('dune-2')).toBeNull();
  });

  it('uses public TMDB artwork and release metadata', () => {
    const movie = mapTmdbSummary({ id: 550, title: 'Fight Club', release_date: '1999-10-15', poster_path: '/poster.jpg', backdrop_path: '/backdrop.jpg', vote_average: 8.433, genre_ids: [18], original_language: 'en' }, 'movie');
    expect(movie.poster).toBe('https://image.tmdb.org/t/p/w500/poster.jpg');
    expect(movie.backdrop).toBe('https://image.tmdb.org/t/p/w1280/backdrop.jpg');
    expect(movie.year).toBe(1999);
    expect(movie.genres).toEqual(['Drama']);
    expect(movie.language).toBe('English');
  });

  it('stops at TMDB’s 500-page result limit', () => {
    expect(nextTmdbPage(1, 20)).toBe(2);
    expect(nextTmdbPage(20, 20)).toBeNull();
    expect(nextTmdbPage(500, 900)).toBeNull();
  });
});
