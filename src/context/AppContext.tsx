import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { seedRounds } from "../data";
import { socialRepository } from "../repositories/social-repository";
import { Comment, FeedbackMode, ReactionType, Round } from "../types";
import { useAuth } from "./auth-context";
type Privacy = {
  visibility: boolean;
  discoverable: boolean;
  recentActivity: boolean;
  invites: boolean;
  hideAge: boolean;
  defaultMode: FeedbackMode;
};
type AppValue = {
  rounds: Round[];
  publishRound: (r: Round) => void;
  react: (id: string, type: ReactionType, hole?: number) => void;
  addComment: (id: string, text: string, hole?: number) => void;
  requestedIds: string[];
  requestJoin: (id: string) => void;
  privacy: Privacy;
  setPrivacy: React.Dispatch<React.SetStateAction<Privacy>>;
  onboardingDone: boolean | null;
  completeOnboarding: () => void;
};
const defaults: Privacy = {
  visibility: true,
  discoverable: true,
  recentActivity: false,
  invites: true,
  hideAge: true,
  defaultMode: "Friendly Banter",
};
const C = createContext<AppValue | null>(null);
const update = (
  items: { type: ReactionType; count: number; reacted?: boolean }[],
  type: ReactionType,
) => {
  const found = items.find((x) => x.type === type);
  if (!found) return [...items, { type, count: 1, reacted: true }];
  return items.map((x) =>
    x.type === type
      ? { ...x, count: x.count + (x.reacted ? -1 : 1), reacted: !x.reacted }
      : x,
  );
};
export function AppProvider({ children }: { children: React.ReactNode }) {
  const { session, configured } = useAuth();
  const [rounds, setRounds] = useState(seedRounds);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState(defaults);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  useEffect(() => {
    AsyncStorage.getItem("dbc-onboarded")
      .then((v) => setOnboardingDone(v === "yes"))
      .catch(() => setOnboardingDone(false));
  }, []);
  useEffect(() => {
    if (!configured || !session) return;
    const refresh = () => socialRepository.loadRounds()
      .then((remote) => {
        if (!remote.length) return;
        setRounds((current) => {
          const remoteIds = new Set(remote.map((round) => round.id));
          return [...remote, ...current.filter((round) => !remoteIds.has(round.id))];
        });
      })
      .catch(() => undefined);
    refresh();
    return socialRepository.subscribeToFeed(refresh);
  }, [configured, session]);
  const completeOnboarding = () => {
    setOnboardingDone(true);
    AsyncStorage.setItem("dbc-onboarded", "yes").catch(() => {});
  };
  const react = (id: string, type: ReactionType, hole?: number) =>
    setRounds((rs) =>
      {
        const next = rs.map((r) => {
        if (r.id !== id) return r;
        if (hole)
          return {
            ...r,
            holes: r.holes.map((h) =>
              h.hole === hole
                ? { ...h, reactions: update(h.reactions || [], type) }
                : h,
            ),
          };
        return { ...r, reactions: update(r.reactions, type) };
        });
        const changed = next.find((round) => round.id === id);
        const reaction = hole
          ? changed?.holes.find((item) => item.hole === hole)?.reactions?.find((item) => item.type === type)
          : changed?.reactions.find((item) => item.type === type);
        socialRepository.addReaction(id, type, Boolean(reaction?.reacted), hole).catch(() => undefined);
        return next;
      },
    );
  const addComment = (id: string, text: string, hole?: number) =>
    setRounds((rs) =>
      rs.map((r) => {
        if (r.id !== id) return r;
        const c: Comment = {
          id: `c-${Date.now()}`,
          user: {
            id: "me",
            name: "Archis Dhar",
            initials: "AD",
            color: "#123C2C",
            ageBand: "24–29",
          },
          text,
          createdAt: "Now",
          hole,
        };
        const next = hole
          ? {
              ...r,
              holes: r.holes.map((h) =>
                h.hole === hole
                  ? { ...h, comments: [...(h.comments || []), c] }
                  : h,
              ),
            }
          : { ...r, comments: [...r.comments, c] };
        socialRepository.addComment(id, c).catch(() => undefined);
        return next;
      }),
    );
  const value = useMemo(
    () => ({
      rounds,
      publishRound: (r: Round) => {
        setRounds((x) => [r, ...x.filter((item) => item.id !== r.id)]);
        socialRepository.upsertRound(r, r.feedbackMode !== "Private").catch(() => undefined);
      },
      react,
      addComment,
      requestedIds,
      requestJoin: (id: string) =>
        setRequestedIds((x) => (x.includes(id) ? x : [...x, id])),
      privacy,
      setPrivacy,
      onboardingDone,
      completeOnboarding,
    }),
    [rounds, requestedIds, privacy, onboardingDone],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useApp = () => {
  const v = useContext(C);
  if (!v) throw new Error("AppProvider missing");
  return v;
};
