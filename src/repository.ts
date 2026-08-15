import {
  clubs,
  courses,
  openRounds,
  profiles,
  recap,
  seedRounds,
  users,
} from "./data";
import {
  Club,
  Course,
  GolfProfile,
  OpenRound,
  Round,
  User,
  WeeklyRecap,
} from "./types";
export interface GolfRepository {
  getRounds(): Promise<Round[]>;
  getCourses(): Promise<Course[]>;
  getUsers(): Promise<User[]>;
  getProfiles(): Promise<Record<string, GolfProfile>>;
  getClubs(): Promise<Club[]>;
  getOpenRounds(): Promise<OpenRound[]>;
  getRecap(): Promise<WeeklyRecap>;
}
const done = <T>(v: T) => Promise.resolve(v);
export const mockRepository: GolfRepository = {
  getRounds: () => done(seedRounds),
  getCourses: () => done(courses),
  getUsers: () => done(users),
  getProfiles: () => done(profiles),
  getClubs: () => done(clubs),
  getOpenRounds: () => done(openRounds),
  getRecap: () => done(recap),
};
