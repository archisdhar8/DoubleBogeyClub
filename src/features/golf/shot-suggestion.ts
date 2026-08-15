import { distanceYards } from "./geo";
import { LocationSnapshot, ShotCandidate } from "./types";

const MAX_ACCURACY_METERS = 15;
const MIN_SHOT_YARDS = 20;
const STABLE_WINDOW_MS = 6_000;
const STABLE_RADIUS_YARDS = 6;

export class ShotSuggestionEngine {
  private anchor: LocationSnapshot | null = null;
  private samples: LocationSnapshot[] = [];
  private lastCandidateEnd: LocationSnapshot | null = null;

  reset(location?: LocationSnapshot | null) {
    this.anchor = location ?? null;
    this.samples = [];
    this.lastCandidateEnd = null;
  }

  confirm(candidate: ShotCandidate, snapshot: LocationSnapshot) {
    this.anchor = { ...snapshot, latitude: candidate.end.latitude, longitude: candidate.end.longitude };
    this.samples = [];
    this.lastCandidateEnd = null;
  }

  dismiss(snapshot: LocationSnapshot) {
    this.anchor = snapshot;
    this.samples = [];
    this.lastCandidateEnd = null;
  }

  consider(snapshot: LocationSnapshot, hole: number, motionEvidence = false): ShotCandidate | null {
    if (snapshot.accuracy == null || snapshot.accuracy > MAX_ACCURACY_METERS) return null;
    this.samples = [...this.samples, snapshot].filter((item) => snapshot.timestamp - item.timestamp <= STABLE_WINDOW_MS);
    if (!this.anchor) {
      this.anchor = snapshot;
      return null;
    }
    const first = this.samples[0];
    if (!first || snapshot.timestamp - first.timestamp < STABLE_WINDOW_MS) return null;
    const stableDistance = distanceYards(first, snapshot) ?? Infinity;
    if (stableDistance > STABLE_RADIUS_YARDS) return null;
    const shotDistance = distanceYards(this.anchor, snapshot) ?? 0;
    if (shotDistance < MIN_SHOT_YARDS) return null;
    if (this.lastCandidateEnd && (distanceYards(this.lastCandidateEnd, snapshot) ?? Infinity) < STABLE_RADIUS_YARDS) return null;
    this.lastCandidateEnd = snapshot;
    return {
      id: `shot-candidate-${snapshot.timestamp}`,
      hole,
      start: { latitude: this.anchor.latitude, longitude: this.anchor.longitude },
      end: { latitude: snapshot.latitude, longitude: snapshot.longitude },
      distanceYards: shotDistance,
      confidence: motionEvidence ? 0.88 : 0.68,
      motionEvidence,
      createdAt: new Date(snapshot.timestamp).toISOString(),
    };
  }
}

export const shotSuggestionDefaults = {
  maxAccuracyMeters: MAX_ACCURACY_METERS,
  minShotYards: MIN_SHOT_YARDS,
  stableWindowMs: STABLE_WINDOW_MS,
  stableRadiusYards: STABLE_RADIUS_YARDS,
};
