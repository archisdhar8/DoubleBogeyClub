import assert from "node:assert/strict";
import test from "node:test";
import { demoCourse } from "../src/features/golf/demo-course";
import { distanceYards, yardagesToGreen } from "../src/features/golf/geo";
import { calculateMatchLeaderboard } from "../src/features/golf/match-scoring";
import { ShotSuggestionEngine, shotSuggestionDefaults } from "../src/features/golf/shot-suggestion";
import type { LocationSnapshot, RoundHoleScore } from "../src/features/golf/types";

function snapshot(latitude: number, longitude: number, timestamp: number, accuracy = 5): LocationSnapshot {
  return { latitude, longitude, timestamp, accuracy, altitude: null, speed: null, heading: null };
}

test("Haversine yardages are local, symmetric, and rounded", () => {
  const tee = { latitude: 37.79, longitude: -122.46 };
  const target = { latitude: 37.791, longitude: -122.46 };
  const forward = distanceYards(tee, target);
  assert.equal(forward, distanceYards(target, tee));
  assert.ok((forward ?? 0) >= 120 && (forward ?? 0) <= 123);
  assert.equal(distanceYards(null, target), null);
});

test("demo course has complete tee, fairway, and green geometry", () => {
  assert.equal(demoCourse.holeData.length, 18);
  assert.ok(demoCourse.holeData.every((hole) => hole.tee && hole.fairway && hole.green && hole.greenFront && hole.greenCenter && hole.greenBack));
  const hole = demoCourse.holeData[0];
  const yardages = yardagesToGreen(hole.tee!, hole);
  assert.ok((yardages.center ?? 0) > 200);
  assert.ok((yardages.front ?? 0) < (yardages.back ?? 0));
});

test("shot suggestions require accurate movement followed by a stable dwell", () => {
  const engine = new ShotSuggestionEngine();
  const start = snapshot(37.79, -122.46, 0);
  assert.equal(engine.consider(start, 1), null);
  const moved = snapshot(37.7904, -122.46, 1_000);
  assert.equal(engine.consider(moved, 1), null);
  const candidate = engine.consider(snapshot(37.7904, -122.46, 7_000), 1, true);
  assert.ok(candidate);
  assert.equal(candidate?.hole, 1);
  assert.equal(candidate?.motionEvidence, true);
  assert.ok((candidate?.distanceYards ?? 0) >= shotSuggestionDefaults.minShotYards);
});

test("poor GPS accuracy never creates a shot candidate", () => {
  const engine = new ShotSuggestionEngine();
  engine.consider(snapshot(37.79, -122.46, 0), 1);
  engine.consider(snapshot(37.791, -122.46, 1_000, 40), 1);
  assert.equal(engine.consider(snapshot(37.791, -122.46, 8_000, 40), 1), null);
});

function scores(values: number[]): RoundHoleScore[] {
  return values.map((strokes, index) => ({ hole: index + 1, par: 4, strokes, putts: 2, fairway: "hit", gir: false, penalties: 0 }));
}

test("friendly match leaderboard scores stroke play, match play, and skins", () => {
  const players = { me: scores([4, 5, 4]), friend: scores([5, 4, 6]) };
  assert.equal(calculateMatchLeaderboard("Stroke Play", players, 3, 10)[0].participantId, "me");
  const match = calculateMatchLeaderboard("Match Play", players, 3, 10);
  assert.equal(match.find((entry) => entry.participantId === "me")?.points, 2);
  const skins = calculateMatchLeaderboard("Skins", players, 3, 10);
  assert.equal(skins.find((entry) => entry.participantId === "me")?.points, 20);
});
