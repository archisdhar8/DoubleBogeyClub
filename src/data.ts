import {
  Club,
  Course,
  GolfProfile,
  OpenRound,
  Round,
  User,
  WeeklyRecap,
} from "./types";
const pattern = [4, 4, 3, 5, 4, 3, 4, 5, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4];
export const makeHoles = () =>
  pattern.map((par, i) => ({
    number: i + 1,
    par,
    yards: par === 3 ? 165 + i : par === 5 ? 495 + i * 2 : 365 + i * 3,
  }));
export const courses: Course[] = [
  "Presidio Golf Course",
  "TPC Harding Park",
  "Lincoln Park Golf Course",
  "Sharp Park Golf Course",
  "Corica Park",
].map((name, i) => ({
  id: `course-${i + 1}`,
  name,
  city: i === 4 ? "Alameda, CA" : "San Francisco, CA",
  holes: makeHoles(),
}));
export const users: User[] = [
  {
    id: "me",
    name: "Archis Dhar",
    initials: "AD",
    color: "#123C2C",
    ageBand: "24–29",
  },
  {
    id: "jamie",
    name: "Jamie Chen",
    initials: "JC",
    color: "#DD775C",
    ageBand: "24–29",
  },
  {
    id: "maya",
    name: "Maya Patel",
    initials: "MP",
    color: "#675D9D",
    ageBand: "24–29",
  },
  {
    id: "leo",
    name: "Leo Martinez",
    initials: "LM",
    color: "#2C7390",
    ageBand: "30–35",
  },
  {
    id: "nina",
    name: "Nina Park",
    initials: "NP",
    color: "#9A5B72",
    ageBand: "24–29",
  },
];
const scores = (s: number[]) =>
  makeHoles()
    .slice(0, s.length)
    .map((h, i) => ({
      hole: h.number,
      par: h.par,
      score: s[i],
      reactions: [],
      comments: [],
    }));
export const seedRounds: Round[] = [
  {
    id: "round-jamie",
    user: users[1],
    courseId: "course-1",
    course: "Presidio Golf Course",
    playedAt: "2h",
    caption: "We don’t discuss holes 14–17.",
    feedbackMode: "Roast Me",
    holes: scores([5, 5, 4, 6, 5, 4, 5, 5, 4, 5, 4, 5, 6, 8, 7, 5, 7, 4]),
    reactions: [
      { type: "beach", count: 8 },
      { type: "lumberjack", count: 4 },
      { type: "meltdown", count: 12 },
    ],
    comments: [
      {
        id: "c1",
        user: users[2],
        text: "The back nine needs its own documentary.",
        createdAt: "1h",
      },
    ],
  },
  {
    id: "round-maya",
    user: users[2],
    courseId: "course-2",
    course: "TPC Harding Park",
    playedAt: "Yesterday",
    caption: "New personal best. Please ignore the three-putt on 18.",
    feedbackMode: "Friendly Banter",
    holes: scores([4, 5, 3, 6, 5, 3, 5, 6, 4, 4, 4, 5, 5, 5, 4, 3, 6, 6]),
    reactions: [
      { type: "fire", count: 15 },
      { type: "birdie", count: 6 },
      { type: "meltdown", count: 2 },
    ],
    comments: [],
  },
  {
    id: "round-leo",
    user: users[3],
    courseId: "course-3",
    course: "Lincoln Park Golf Course",
    playedAt: "Sun",
    caption: "Fog, cliffs, and exactly zero fairways found.",
    feedbackMode: "Serious Feedback",
    holes: scores([5, 5, 4, 6, 4, 4, 5, 6, 5]),
    reactions: [
      { type: "lumberjack", count: 9 },
      { type: "beach", count: 3 },
    ],
    comments: [],
  },
];
export const profiles: Record<string, GolfProfile> = {
  me: {
    userId: "me",
    homeCourses: ["Presidio Golf Course", "Lincoln Park Golf Course"],
    typicalScore: "90–100",
    handicap: 20.4,
    style: "Casual",
    transport: "Walking",
    tee: "White",
    availability: "Weekend mornings",
    friends: 18,
    discoverable: true,
  },
  maya: {
    userId: "maya",
    homeCourses: ["TPC Harding Park"],
    typicalScore: "95–105",
    style: "Casual",
    transport: "Walking",
    tee: "Forward",
    availability: "Weekend mornings",
    friends: 3,
    discoverable: true,
  },
  leo: {
    userId: "leo",
    homeCourses: ["Presidio Golf Course"],
    typicalScore: "85–95",
    handicap: 14.1,
    style: "Competitive",
    transport: "Riding",
    tee: "Blue",
    availability: "Weekday evenings",
    friends: 2,
    discoverable: true,
  },
  nina: {
    userId: "nina",
    homeCourses: ["Corica Park"],
    typicalScore: "90–100",
    style: "Casual",
    transport: "Walking",
    tee: "White",
    availability: "Weekend mornings",
    friends: 5,
    discoverable: true,
  },
};
export const clubs: Club[] = [
  {
    id: "bogey-boys",
    name: "Bay Area Bogey Boys",
    emoji: "🌉",
    description: "Questionable swings, elite group chat.",
    members: 24,
    color: "#214F3C",
    insideJoke: "Breakfast-Ball Champion: Jamie (again)",
  },
  {
    id: "harding-crew",
    name: "Harding Park Weekend Crew",
    emoji: "🌲",
    description: "Early tee times and late excuses.",
    members: 41,
    color: "#416A52",
    insideJoke: "Tree Magnet of the Week: Leo",
  },
  {
    id: "beginner-sf",
    name: "Beginner Golf SF",
    emoji: "✨",
    description: "Low pressure rounds for new golfers.",
    members: 68,
    color: "#8A7652",
    insideJoke: "Most Improved: Priya, by 7 strokes",
  },
];
export const openRounds: OpenRound[] = [
  {
    id: "open-1",
    course: "Presidio Golf Course",
    day: "Saturday",
    approximateTime: "Late morning",
    spots: 2,
    vibe: "Casual",
    scores: "90–105",
    transport: "Walking",
    mutuals: 2,
  },
  {
    id: "open-2",
    course: "Corica Park",
    day: "Sunday",
    approximateTime: "Around 9 AM",
    spots: 1,
    vibe: "Friendly competition",
    scores: "85–100",
    transport: "Riding",
    mutuals: 1,
  },
];
export const recap: WeeklyRecap = {
  rounds: 7,
  bestRound: "Maya · 86 at Harding Park",
  blowUp: "Jamie · 8 on Presidio #14",
  reactions: "Jamie · 31 reactions",
  improved: "Nina · down 6 strokes",
  funniest: "“That ball has a better view than we do.”",
  upcoming: "Saturday · Presidio · 2 spots",
};
