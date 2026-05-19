// Tempo compatibility scoring.
//
// Returns the best fit across three relationships: direct, half-time
// (candidate is 2x the target — divide candidate), and double-time
// (candidate is 0.5x the target — multiply candidate).
//
// Score taper:
//   |offset| <= 6%        : 1.0 -> 0.9 (linear inside the band)
//   6% < |offset| <= 15%  : 0.9 -> 0.0 (linear taper)
//   |offset| > 15%        : 0

export type TempoFit = {
  score: number;
  relationship: 'direct' | 'half-time' | 'double-time' | 'off';
  offsetPct: number;
};

function scoreAt(offsetPct: number): number {
  const abs = Math.abs(offsetPct);
  if (abs <= 6) {
    return 1.0 - (abs / 6) * 0.1;
  }
  if (abs <= 15) {
    return 0.9 - ((abs - 6) / 9) * 0.9;
  }
  return 0;
}

type Trial = {
  relationship: 'direct' | 'half-time' | 'double-time';
  effective: number;
};

export function tempoFit(candidateBpm: number, targetBpm: number): TempoFit {
  if (!Number.isFinite(candidateBpm) || !Number.isFinite(targetBpm)) {
    return { score: 0, relationship: 'off', offsetPct: 0 };
  }
  if (targetBpm <= 0 || candidateBpm <= 0) {
    return { score: 0, relationship: 'off', offsetPct: 0 };
  }

  const trials: Trial[] = [
    { relationship: 'direct', effective: candidateBpm },
    { relationship: 'half-time', effective: candidateBpm / 2 },
    { relationship: 'double-time', effective: candidateBpm * 2 },
  ];

  let best: TempoFit = { score: 0, relationship: 'off', offsetPct: 0 };
  for (const trial of trials) {
    const offsetPct = ((trial.effective - targetBpm) / targetBpm) * 100;
    const score = scoreAt(offsetPct);
    if (score > best.score) {
      best = { score, relationship: trial.relationship, offsetPct };
    }
  }
  return best;
}
