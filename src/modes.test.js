import { describe, it, expect } from 'vitest';
import { timeLimitFor, moveLimitFor, starsFromTime, previousDayKey, seededRandom, dailyLevel } from './modes.js';
import { generateLevel, numColorsForLevel } from './game.js';

describe('mode limits', () => {
  it('get tighter with difficulty and never go below the reference', () => {
    for (const lb of [1, 6, 20, 70]) {
      const [e, n, h] = ['easy', 'normal', 'hard'].map(t => moveLimitFor(lb, t));
      expect(e).toBeGreaterThan(n);
      expect(n).toBeGreaterThan(h);
      expect(h).toBeGreaterThan(lb);
      const [te, tn, th] = ['easy', 'normal', 'hard'].map(t => timeLimitFor(lb, t));
      expect(te).toBeGreaterThan(tn);
      expect(tn).toBeGreaterThan(th);
    }
  });
  it('stars follow the remaining time', () => {
    expect([10, 50, 60, 75, 76, 99].map(s => starsFromTime(s, 100))).toEqual([3, 3, 2, 2, 1, 1]);
  });
});

describe('daily puzzle', () => {
  const make = key => generateLevel(dailyLevel(key), 'normal', seededRandom(key)).bottles;
  it('is identical for the same day and differs between days', () => {
    expect(make('2026-12-27')).toEqual(make('2026-12-27'));
    expect(make('2026-12-27')).not.toEqual(make('2027-01-03'));
  });
  it('ramps from Monday to Sunday', () => {
    expect(numColorsForLevel(dailyLevel('2026-12-21'))).toBe(5);
    expect(numColorsForLevel(dailyLevel('2026-12-27'))).toBe(11);
  });
  it('finds the previous day across month and year ends', () => {
    expect(previousDayKey('2027-01-01')).toBe('2026-12-31');
    expect(previousDayKey('2028-03-01')).toBe('2028-02-29');
  });
});
