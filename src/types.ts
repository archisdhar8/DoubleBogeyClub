export type FeedbackMode =
  "Serious Feedback" | "Friendly Banter" | "Roast Me" | "Private";
export type ReactionType =
  "bomb" | "beach" | "lumberjack" | "meltdown" | "fire" | "birdie";
export type Reaction = { type: ReactionType; count: number; reacted?: boolean };
export type User = {
  id: string;
  name: string;
  initials: string;
  color: string;
  ageBand: string;
  avatarUri?: string;
};
export type GolfProfile = {
  userId: string;
  homeCourses: string[];
  typicalScore: string;
  handicap?: number;
  style: "Casual" | "Competitive";
  transport: "Walking" | "Riding";
  tee: string;
  availability: string;
  friends: number;
  discoverable: boolean;
};
export type Hole = { number: number; par: number; yards: number };
export type Course = { id: string; name: string; city: string; holes: Hole[] };
export type Comment = {
  id: string;
  user: User;
  text: string;
  createdAt: string;
  hole?: number;
};
export type HoleScore = {
  hole: number;
  par: number;
  score: number;
  reactions?: Reaction[];
  comments?: Comment[];
};
export type Round = {
  id: string;
  user: User;
  courseId: string;
  course: string;
  playedAt: string;
  caption: string;
  feedbackMode: FeedbackMode;
  holes: HoleScore[];
  reactions: Reaction[];
  comments: Comment[];
  imageUri?: string;
  invitedFriendIds?: string[];
  openSpots?: number;
  gpsSessionId?: string;
  metrics?: {
    putts: number;
    fairwaysHit: number;
    fairwaysEligible: number;
    gir: number;
    trackedShots: number;
  };
  matchSummary?: {
    format: string;
    stakePoints: number;
    prize: string;
    players: string[];
  };
};
export type Club = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  members: number;
  color: string;
  insideJoke: string;
};
export type OpenRound = {
  id: string;
  course: string;
  day: string;
  approximateTime: string;
  spots: number;
  vibe: string;
  scores: string;
  transport: string;
  mutuals: number;
  requested?: boolean;
};
export type MatchPreference = {
  courses: string[];
  ageBand: string;
  scoreRange: string;
  tee: string;
  transport: string;
  style: string;
  availability: string;
  format: string;
  betting: string;
  pace: string;
  openToPeople: boolean;
};
export type WeeklyRecap = {
  rounds: number;
  bestRound: string;
  blowUp: string;
  reactions: string;
  improved: string;
  funniest: string;
  upcoming: string;
};
export type FriendlyGameFormat = "Stroke Play" | "Match Play" | "Skins" | "Nassau" | "Wolf";
export type FriendlyMatch = {
  id: string;
  courseId: string;
  course: string;
  holes: 9 | 18;
  format: FriendlyGameFormat;
  playerIds: string[];
  stakePoints: number;
  prize: "Bragging rights" | "Buy the drinks" | "Winner picks next course";
  currentHole: number;
  points: Record<string, number>;
};
