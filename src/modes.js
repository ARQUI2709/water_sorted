// ============================================
// GAME MODES — rules per mode (pure module)
// ============================================
//
// Every mode except `daily` has its own level progression; `daily` is a
// single seeded puzzle per calendar day, identical for every player.

export const MODES = {
  classic: { id: 'classic', name: 'Classic',     icon: 'bottle',   color: '#34d2f7', desc: 'Sort every color at your own pace. Fewer moves, more stars.' },
  timed:   { id: 'timed',   name: 'Time Attack', icon: 'clock',    color: '#ff9e58', desc: 'Finish before the clock hits zero. Spare time earns stars.' },
  moves:   { id: 'moves',   name: 'Move Limit',  icon: 'moves',    color: '#ff6fae', desc: 'A limited number of pours. Plan before you pour.' },
  zen:     { id: 'zen',     name: 'Zen',         icon: 'zen',      color: '#3fd68f', desc: 'No clock, no stars. Unlimited undos and hints.' },
  daily:   { id: 'daily',   name: 'Daily',       icon: 'calendar', color: '#ffd96a', desc: 'One puzzle a day, the same for everyone. Keep the streak.' },
};

export const ZEN_LIMITS = { undos: Infinity, hints: Infinity, addBottles: 5 };

// --- Time Attack ---

const TIME_RULES = {
  easy:   { perMove: 6,   base: 25 },
  normal: { perMove: 4.5, base: 20 },
  hard:   { perMove: 3,   base: 15 },
};

// Seconds allowed; `lowerBound` is movesLowerBound() of the starting board
export function timeLimitFor(lowerBound, tier, hiddenSegments = 0) {
  const { perMove, base } = TIME_RULES[tier] || TIME_RULES.normal;
  const secs = base + perMove * (lowerBound + hiddenSegments * 0.5);
  return Math.ceil(secs / 5) * 5;
}

export function starsFromTime(secondsUsed, limit) {
  const left = (limit - secondsUsed) / limit;
  return left >= 0.5 ? 3 : left >= 0.25 ? 2 : 1;
}

// --- Move Limit ---

const MOVE_RULES = {
  easy:   { factor: 1.6,  extra: 8 },
  normal: { factor: 1.35, extra: 5 },
  hard:   { factor: 1.15, extra: 3 },
};

// `reference` is the lower bound at first, then the exact optimum if the
// solver finds it — so the limit is never below what is achievable.
export function moveLimitFor(reference, tier, hiddenSegments = 0) {
  const { factor, extra } = MOVE_RULES[tier] || MOVE_RULES.normal;
  return Math.ceil(reference * factor + hiddenSegments * 0.3) + extra;
}

// --- Daily ---

// Local calendar day as YYYY-MM-DD
export function dayKey(date = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function previousDayKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d - 1));
}

// Deterministic PRNG (FNV-1a hash of the seed → mulberry32)
export function seededRandom(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Difficulty ramps up through the week: Monday 5 colors … Sunday 11
export function dailyLevel(key) {
  const [y, m, d] = key.split('-').map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7; // Monday = 0
  return 5 + weekday * 2;
}
