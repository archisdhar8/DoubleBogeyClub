import { MatchFormat, RoundHoleScore } from "./types";

export type MatchLeaderboardEntry = {
  participantId: string;
  gross: number;
  par: number;
  relative: number;
  points: number;
};

function uniqueLow(entries: { participantId: string; value: number }[]) {
  const lowest = Math.min(...entries.map((entry) => entry.value));
  const winners = entries.filter((entry) => entry.value === lowest);
  return winners.length === 1 ? winners[0].participantId : null;
}

export function calculateMatchLeaderboard(
  format: MatchFormat,
  scoresByParticipant: Record<string, RoundHoleScore[]>,
  throughHole: number,
  stakePoints: number,
): MatchLeaderboardEntry[] {
  const ids = Object.keys(scoresByParticipant);
  const points = Object.fromEntries(ids.map((id) => [id, 0])) as Record<string, number>;
  for (let hole = 1; hole <= throughHole; hole += 1) {
    const holeEntries = ids.map((participantId) => ({
      participantId,
      value: scoresByParticipant[participantId].find((score) => score.hole === hole)?.strokes ?? 99,
    }));
    const winner = uniqueLow(holeEntries);
    if (!winner) continue;
    if (format === "Match Play") points[winner] += 1;
    if (format === "Skins" || format === "Wolf") points[winner] += stakePoints;
  }
  if (format === "Nassau") {
    const segments = [[1, Math.min(9, throughHole)], [10, throughHole], [1, throughHole]] as const;
    for (const [start, end] of segments) {
      if (end < start) continue;
      const winner = uniqueLow(ids.map((participantId) => ({
        participantId,
        value: scoresByParticipant[participantId]
          .filter((score) => score.hole >= start && score.hole <= end)
          .reduce((sum, score) => sum + score.strokes, 0),
      })));
      if (winner) points[winner] += stakePoints;
    }
  }
  return ids.map((participantId) => {
    const played = scoresByParticipant[participantId].filter((score) => score.hole <= throughHole);
    const gross = played.reduce((sum, score) => sum + score.strokes, 0);
    const par = played.reduce((sum, score) => sum + score.par, 0);
    return { participantId, gross, par, relative: gross - par, points: points[participantId] };
  }).sort((a, b) => format === "Stroke Play" ? a.gross - b.gross : b.points - a.points || a.gross - b.gross);
}
