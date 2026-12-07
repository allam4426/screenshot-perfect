const BASE = 'https://bingeapi.st/embed';
export function movieEmbedUrl(tmdbId: number) { return `${BASE}/movie/${tmdbId}`; }
export function episodeEmbedUrl(tmdbId: number, season: number, episode: number) { return `${BASE}/tv/${tmdbId}/${season}/${episode}`; }
export type EpisodeRef = { season: number; episode: number };
/** Next episode within the season list, rolling into the next season's first episode. */
export function nextEpisode(seasons: { number: number; episodes: number }[], current: EpisodeRef): EpisodeRef | null {
  const i = seasons.findIndex(s => s.number === current.season);
  const s = seasons[i];
  if (!s) return null;
  if (current.episode < s.episodes) return { season: s.number, episode: current.episode + 1 };
  const n = seasons.slice(i + 1).find(x => x.episodes > 0);
  return n ? { season: n.number, episode: 1 } : null;
}
