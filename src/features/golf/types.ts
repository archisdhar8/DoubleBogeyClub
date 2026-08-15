export type Coordinate = { latitude: number; longitude: number };
export type PolygonGeometry = { type: "Polygon"; coordinates: Coordinate[][] };
export type LineGeometry = { type: "LineString"; coordinates: Coordinate[] };

export type ProviderAttribution = {
  provider: "OpenGolfAPI" | "Double Bogey Club Demo";
  license: "ODbL-1.0" | "Demo data";
  text: string;
  url?: string;
};

export type CourseSummary = {
  id: string;
  name: string;
  city: string;
  state: string;
  center: Coordinate;
  par: number;
  holes: number;
  type?: string;
  geometryReady: boolean;
  attribution: ProviderAttribution;
};

export type TeeSet = {
  id: string;
  name: string;
  color: string;
  gender?: string;
  rating?: number;
  slope?: number;
  par: number;
  yardage: number;
};

export type HazardGeometry = {
  id: string;
  kind: "bunker" | "water" | "other";
  name?: string;
  polygon?: PolygonGeometry;
  point?: Coordinate;
};

export type HoleGeometry = {
  number: number;
  par: number;
  handicap?: number;
  yardsByTee: Record<string, number>;
  tee?: Coordinate;
  fairway?: PolygonGeometry;
  green?: PolygonGeometry;
  greenFront?: Coordinate;
  greenCenter?: Coordinate;
  greenBack?: Coordinate;
  hazards: HazardGeometry[];
};

export type CourseGeometry = CourseSummary & {
  address?: string;
  tees: TeeSet[];
  holeData: HoleGeometry[];
  downloadedAt: string;
};

export type LocationStatus =
  | "idle"
  | "requestingPermission"
  | "permissionDenied"
  | "searching"
  | "poorAccuracy"
  | "ready"
  | "unavailable";

export type LocationSnapshot = Coordinate & {
  accuracy: number | null;
  altitude: number | null;
  speed: number | null;
  heading: number | null;
  timestamp: number;
};

export interface LocationService {
  currentLocation: LocationSnapshot | null;
  accuracy: number | null;
  status: LocationStatus;
  startTracking(): Promise<void>;
  stopTracking(): void;
  subscribe(listener: () => void): () => void;
}

export type FairwayResult = "hit" | "left" | "right" | "short" | "long" | "na";
export type Lie = "tee" | "fairway" | "rough" | "sand" | "recovery" | "green";
export type ShotOutcome = "good" | "miss-left" | "miss-right" | "short" | "long" | "penalty";

export type RoundHoleScore = {
  hole: number;
  par: number;
  strokes: number;
  putts: number;
  fairway: FairwayResult;
  gir: boolean;
  penalties: number;
  notes?: string;
};

export type ShotCandidate = {
  id: string;
  hole: number;
  start: Coordinate;
  end: Coordinate;
  distanceYards: number;
  confidence: number;
  motionEvidence: boolean;
  createdAt: string;
};

export type TrackedShot = ShotCandidate & {
  club: string;
  lie: Lie;
  outcome: ShotOutcome;
  source: "suggested" | "manual";
  confirmedAt: string;
};

export type MatchFormat = "Stroke Play" | "Match Play" | "Skins" | "Nassau" | "Wolf";
export type VirtualStake = {
  points: number;
  prize: "Bragging rights" | "Buy the drinks" | "Winner picks next course";
};
export type RoundParticipant = {
  id: string;
  name: string;
  initials: string;
  guest: boolean;
};
export type MatchConfig = {
  format: MatchFormat;
  participants: RoundParticipant[];
  stake: VirtualStake;
};

export type RoundStatus = "draft" | "active" | "paused" | "completed" | "syncPending" | "synced";
export type RoundSession = {
  id: string;
  status: RoundStatus;
  course: CourseGeometry;
  tee: TeeSet;
  currentHole: number;
  startedAt: string;
  completedAt?: string;
  scores: RoundHoleScore[];
  participantScores: Record<string, RoundHoleScore[]>;
  shots: TrackedShot[];
  pendingCandidate?: ShotCandidate;
  rejectedCandidates: number;
  match: MatchConfig;
};

export type GolfMapViewport = {
  center: Coordinate;
  latitudeDelta: number;
  longitudeDelta: number;
};

export interface GolfMapAdapter {
  fitHole(hole: HoleGeometry, golfer?: Coordinate | null): GolfMapViewport;
}
