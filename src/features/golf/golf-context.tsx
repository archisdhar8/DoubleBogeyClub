import AsyncStorage from "@react-native-async-storage/async-storage";
import { DeviceMotion } from "expo-sensors";
import { Platform } from "react-native";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { distanceYards } from "./geo";
import { locationService } from "./location-service";
import { ShotSuggestionEngine } from "./shot-suggestion";
import {
  CourseGeometry,
  Lie,
  LocationSnapshot,
  MatchConfig,
  RoundHoleScore,
  RoundSession,
  ShotCandidate,
  ShotOutcome,
  TeeSet,
  TrackedShot,
} from "./types";

const STORAGE_KEY = "dbc-active-golf-round-v1";

type ShotDetails = { club: string; lie: Lie; outcome: ShotOutcome };
type GolfValue = {
  session: RoundSession | null;
  hydrated: boolean;
  location: LocationSnapshot | null;
  locationStatus: typeof locationService.status;
  beginRound(course: CourseGeometry, tee: TeeSet, match: MatchConfig): void;
  startLocation(): Promise<void>;
  stopLocation(): void;
  goToHole(hole: number): void;
  updateScore(hole: number, patch: Partial<RoundHoleScore>): void;
  updateParticipantScore(participantId: string, hole: number, strokes: number): void;
  addManualShot(details: ShotDetails, end?: LocationSnapshot | null): void;
  confirmCandidate(details: ShotDetails): void;
  dismissCandidate(): void;
  undoLastShot(): void;
  finishRound(): void;
  discardRound(): void;
  markSynced(): void;
};

const GolfContext = createContext<GolfValue | null>(null);

function createScores(course: CourseGeometry): RoundHoleScore[] {
  return course.holeData.map((hole) => ({
    hole: hole.number,
    par: hole.par,
    strokes: hole.par,
    putts: 2,
    fairway: hole.par === 3 ? "na" : "hit",
    gir: false,
    penalties: 0,
  }));
}

function stableId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function GolfProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<RoundSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const suggestionEngine = useRef(new ShotSuggestionEngine());
  const recentMotionAt = useRef(0);
  const location = useSyncExternalStore(
    (listener) => locationService.subscribe(listener),
    () => locationService.currentLocation,
    () => null,
  );
  const locationStatus = useSyncExternalStore(
    (listener) => locationService.subscribe(listener),
    () => locationService.status,
    () => "idle" as const,
  );

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (!value) return setSession(null);
        const stored = JSON.parse(value) as RoundSession;
        setSession({
          ...stored,
          participantScores: stored.participantScores ?? Object.fromEntries(
            stored.match.participants.map((participant) => [participant.id, participant.id === "me" ? stored.scores : createScores(stored.course)]),
          ),
        });
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (session && session.status !== "synced") {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session)).catch(() => undefined);
    } else {
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
    }
  }, [session, hydrated]);

  useEffect(() => {
    if (session?.status !== "active" || Platform.OS === "web") return;
    DeviceMotion.setUpdateInterval(250);
    const subscription = DeviceMotion.addListener((sample) => {
      const acceleration = sample.acceleration;
      if (!acceleration) return;
      const magnitude = Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
      if (magnitude > 11) recentMotionAt.current = Date.now();
    });
    return () => subscription.remove();
  }, [session?.status]);

  useEffect(() => {
    if (!location || session?.status !== "active" || session.pendingCandidate) return;
    const candidate = suggestionEngine.current.consider(
      location,
      session.currentHole,
      Date.now() - recentMotionAt.current < 15_000,
    );
    if (candidate) setSession((current) => current ? { ...current, pendingCandidate: candidate } : current);
  }, [location?.timestamp, session?.status, session?.currentHole, session?.pendingCandidate]);

  useEffect(() => () => locationService.stopTracking(), []);

  const beginRound = useCallback((course: CourseGeometry, tee: TeeSet, match: MatchConfig) => {
    suggestionEngine.current.reset();
    const scores = createScores(course);
    setSession({
      id: stableId("round"),
      status: "active",
      course,
      tee,
      currentHole: 1,
      startedAt: new Date().toISOString(),
      scores,
      participantScores: Object.fromEntries(match.participants.map((participant) => [participant.id, createScores(course)])),
      shots: [],
      rejectedCandidates: 0,
      match,
    });
  }, []);

  const goToHole = useCallback((hole: number) => {
    setSession((current) => {
      if (!current) return current;
      const next = Math.max(1, Math.min(current.course.holeData.length, hole));
      suggestionEngine.current.reset(location);
      return { ...current, currentHole: next, pendingCandidate: undefined };
    });
  }, [location]);

  const updateScore = useCallback((hole: number, patch: Partial<RoundHoleScore>) => {
    setSession((current) => current ? {
      ...current,
      scores: current.scores.map((score) => score.hole === hole ? { ...score, ...patch } : score),
      participantScores: {
        ...current.participantScores,
        me: (current.participantScores.me ?? current.scores).map((score) => score.hole === hole ? { ...score, ...patch } : score),
      },
    } : current);
  }, []);

  const updateParticipantScore = useCallback((participantId: string, hole: number, strokes: number) => {
    setSession((current) => {
      if (!current) return current;
      const existing = current.participantScores[participantId] ?? createScores(current.course);
      const nextScores = existing.map((score) => score.hole === hole ? { ...score, strokes } : score);
      return {
        ...current,
        scores: participantId === "me" ? nextScores : current.scores,
        participantScores: { ...current.participantScores, [participantId]: nextScores },
      };
    });
  }, []);

  const addManualShot = useCallback((details: ShotDetails, end?: LocationSnapshot | null) => {
    setSession((current) => {
      if (!current) return current;
      const hole = current.course.holeData.find((item) => item.number === current.currentHole);
      const start = current.shots.filter((shot) => shot.hole === current.currentHole).at(-1)?.end ?? hole?.tee ?? end ?? location;
      const endpoint = end ?? location ?? start;
      if (!start || !endpoint) return current;
      const shot: TrackedShot = {
        id: stableId("manual-shot"),
        hole: current.currentHole,
        start,
        end: endpoint,
        distanceYards: distanceYards(start, endpoint) ?? 0,
        confidence: 1,
        motionEvidence: false,
        createdAt: new Date().toISOString(),
        confirmedAt: new Date().toISOString(),
        source: "manual",
        ...details,
      };
      return { ...current, shots: [...current.shots, shot] };
    });
  }, [location]);

  const confirmCandidate = useCallback((details: ShotDetails) => {
    setSession((current) => {
      if (!current?.pendingCandidate) return current;
      const candidate = current.pendingCandidate;
      const shot: TrackedShot = {
        ...candidate,
        ...details,
        source: "suggested",
        confirmedAt: new Date().toISOString(),
      };
      if (location) suggestionEngine.current.confirm(candidate, location);
      return { ...current, pendingCandidate: undefined, shots: [...current.shots, shot] };
    });
  }, [location]);

  const dismissCandidate = useCallback(() => {
    if (location) suggestionEngine.current.dismiss(location);
    setSession((current) => current ? {
      ...current,
      pendingCandidate: undefined,
      rejectedCandidates: current.rejectedCandidates + 1,
    } : current);
  }, [location]);

  const value = useMemo<GolfValue>(() => ({
    session,
    hydrated,
    location,
    locationStatus,
    beginRound,
    startLocation: () => locationService.startTracking(),
    stopLocation: () => locationService.stopTracking(),
    goToHole,
    updateScore,
    updateParticipantScore,
    addManualShot,
    confirmCandidate,
    dismissCandidate,
    undoLastShot: () => setSession((current) => current ? { ...current, shots: current.shots.slice(0, -1) } : current),
    finishRound: () => {
      locationService.stopTracking();
      setSession((current) => current ? { ...current, status: "syncPending", completedAt: new Date().toISOString(), pendingCandidate: undefined } : current);
    },
    discardRound: () => {
      locationService.stopTracking();
      setSession(null);
    },
    markSynced: () => setSession((current) => current ? { ...current, status: "synced" } : current),
  }), [session, hydrated, location, locationStatus, beginRound, goToHole, updateScore, updateParticipantScore, addManualShot, confirmCandidate, dismissCandidate]);

  return <GolfContext.Provider value={value}>{children}</GolfContext.Provider>;
}

export function useGolf() {
  const value = useContext(GolfContext);
  if (!value) throw new Error("GolfProvider missing");
  return value;
}
