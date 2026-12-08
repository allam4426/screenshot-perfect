import { describe, expect, it } from 'vitest';
import { isInProgress, progressPercent, readPlayerTime } from '@/lib/progress';
describe('watch progress', () => {
  it('computes percent watched', () => { expect(progressPercent({ position: 30, duration: 120 })).toBe(25); });
  it('shows started titles in Continue Watching', () => { expect(isInProgress({ position: 600, duration: 6000 })).toBe(true); });
  it('drops finished titles from Continue Watching', () => { expect(isInProgress({ position: 5900, duration: 6000 })).toBe(false); });
  it('ignores titles not started', () => { expect(isInProgress({ position: 0, duration: 6000 })).toBe(false); });
  it('reads nested player time events', () => { expect(readPlayerTime(JSON.stringify({ type: 'PLAYER_EVENT', data: { currentTime: 50, duration: 100 } }))).toEqual({ position: 50, duration: 100 }); });
});
