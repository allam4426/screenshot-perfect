export type Progress = { position: number; duration: number };
/** Percent watched, 0-100. */
export function progressPercent(p: Progress): number {
  if (!p.duration || p.duration <= 0) return 0;
  return Math.min(100, Math.max(0, (100 * p.position) / p.duration));
}
/** A title belongs in Continue Watching once started and until 95% watched. */
export function isInProgress(p: Progress): boolean {
  const pct = progressPercent(p);
  return p.position > 0 && pct < 95;
}
/** Read playback time from a player's postMessage payload, when the provider sends one. */
export function readPlayerTime(raw: unknown): Progress | null {
  let data: unknown = raw;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch { return null; } }
  const pick = (o: unknown): Progress | null => {
    if (!o || typeof o !== 'object') return null;
    const r = o as Record<string, unknown>;
    const pos = Number(r['currentTime'] ?? r['position'] ?? r['time']), dur = Number(r['duration']);
    return Number.isFinite(pos) && Number.isFinite(dur) && dur > 0 ? { position: pos, duration: dur } : null;
  };
  return pick(data) ?? (data && typeof data === 'object' ? pick((data as Record<string, unknown>)['data']) : null);
}
