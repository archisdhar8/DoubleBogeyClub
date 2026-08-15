import assert from "node:assert/strict";
import test from "node:test";
import { makeHoles, seedRounds } from "../src/data";
import type { MatchPreference, Round } from "../src/types";
import {
  backNine,
  canShowInFeed,
  compatibilityScore,
  frontNine,
  generateMoments,
  relativeToPar,
  totalPar,
  totalScore,
  visibleRounds,
} from "../src/utils";

test("round totals split front and back nine correctly", () => {
  const round = seedRounds[0];
  assert.equal(frontNine(round.holes), 43);
  assert.equal(backNine(round.holes), 51);
  assert.equal(totalScore(round.holes), 94);
});

test("relative-to-par uses the holes actually played", () => {
  const pars = makeHoles().map((h) => ({ hole: h.number, par: h.par, score: h.par }));
  assert.equal(totalPar(pars), 72);
  assert.equal(relativeToPar(pars), 0);
  assert.equal(relativeToPar(pars.slice(0, 9)), 0);
});

test("compatibility score rewards explainable shared preferences", () => {
  const base: MatchPreference = { courses:["Presidio"], ageBand:"24–29", scoreRange:"90–100", tee:"White", transport:"Walking", style:"Casual", availability:"Weekends", format:"18", betting:"No", pace:"Relaxed", openToPeople:true };
  const same = compatibilityScore(base, base);
  const different = compatibilityScore(base, { courses:["Corica"], ageBand:"30–35", scoreRange:"80–90", tee:"Blue", transport:"Riding", style:"Competitive", availability:"Weekdays", format:"9", betting:"Yes", pace:"Fast", openToPeople:false });
  assert.equal(same, 95);
  assert.equal(different, 55);
});

test("roasting is opt-in and private rounds never enter public feed", () => {
  assert.equal(canShowInFeed("Roast Me"), true);
  assert.equal(canShowInFeed("Private"), false);
  const privateRound: Round = { ...seedRounds[0], id:"private", feedbackMode:"Private" };
  assert.deepEqual(visibleRounds([privateRound, seedRounds[1]]).map((r) => r.id), [seedRounds[1].id]);
});

test("automatic moments identify back-nine collapse and strong finish", () => {
  const moments = generateMoments(seedRounds[0].holes);
  assert.ok(moments.some((m) => m.includes("back nine")));
  const finish = seedRounds[1].holes.map((h, i, all) => i >= all.length - 2 ? { ...h, score:h.par } : h);
  assert.ok(generateMoments(finish).includes("Finished with back-to-back pars."));
});
