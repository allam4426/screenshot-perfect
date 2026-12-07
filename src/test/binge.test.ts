import { describe, expect, it } from 'vitest';
import { episodeEmbedUrl, movieEmbedUrl, nextEpisode } from '@/lib/binge';
describe('BingeAPI player URLs', () => {
  it('builds the movie URL from the TMDB id', () => expect(movieEmbedUrl(693134)).toBe('https://bingeapi.st/embed/movie/693134'));
  it('builds the episode URL from TMDB id, season and episode', () => expect(episodeEmbedUrl(66732, 2, 5)).toBe('https://bingeapi.st/embed/tv/66732/2/5'));
  const seasons = [{ number: 1, episodes: 2 }, { number: 2, episodes: 3 }];
  it('goes to the next episode in the season', () => expect(nextEpisode(seasons, { season: 1, episode: 1 })).toEqual({ season: 1, episode: 2 }));
  it('rolls over to the next season', () => expect(nextEpisode(seasons, { season: 1, episode: 2 })).toEqual({ season: 2, episode: 1 }));
  it('stops after the last episode', () => expect(nextEpisode(seasons, { season: 2, episode: 3 })).toBeNull());
});
