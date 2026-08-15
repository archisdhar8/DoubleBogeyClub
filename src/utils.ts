import { FeedbackMode, HoleScore, MatchPreference, Round } from "./types";
export const frontNine = (h: HoleScore[]) =>
  h.slice(0, 9).reduce((n, x) => n + x.score, 0);
export const backNine = (h: HoleScore[]) =>
  h.slice(9, 18).reduce((n, x) => n + x.score, 0);
export const totalScore = (h: HoleScore[]) =>
  h.reduce((n, x) => n + x.score, 0);
export const totalPar = (h: HoleScore[]) => h.reduce((n, x) => n + x.par, 0);
export const relativeToPar = (h: HoleScore[]) => totalScore(h) - totalPar(h);
export const formatRelative = (n: number) =>
  n === 0 ? "E" : n > 0 ? `+${n}` : `${n}`;
export const canShowInFeed = (m: FeedbackMode) => m !== "Private";
export const visibleRounds = (r: Round[]) =>
  r.filter((x) => canShowInFeed(x.feedbackMode));
export function compatibilityScore(a: MatchPreference, b: MatchPreference) {
  const c = [
    a.courses.some((x) => b.courses.includes(x)),
    a.ageBand === b.ageBand,
    a.scoreRange === b.scoreRange,
    a.tee === b.tee,
    a.transport === b.transport,
    a.style === b.style,
    a.availability === b.availability,
    a.format === b.format,
    a.betting === b.betting,
    a.pace === b.pace,
    a.openToPeople && b.openToPeople,
  ];
  return Math.round(55 + (c.filter(Boolean).length / c.length) * 40);
}
export function generateMoments(h: HoleScore[]) {
  const m: string[] = [];
  const d = h.filter((x) => x.score - x.par >= 2);
  if (d.length >= 3) m.push(`Survived ${d.length} double bogeys or worse.`);
  const f = frontNine(h),
    b = backNine(h);
  if (b - f >= 4) m.push(`Lost ${b - f} strokes on the back nine.`);
  const last = h.slice(-2);
  if (last.length === 2 && last.every((x) => x.score <= x.par))
    m.push("Finished with back-to-back pars.");
  const best = h.reduce(
    (a, b) => (b.score - b.par < a.score - a.par ? b : a),
    h[0],
  );
  if (best)
    m.push(
      `Hole ${best.hole} was the bright spot at ${formatRelative(best.score - best.par)}.`,
    );
  return m;
}
