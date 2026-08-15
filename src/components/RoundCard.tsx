import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useApp } from "../context/AppContext";
import { colors, radius, spacing } from "../theme";
import { ReactionType, Round } from "../types";
import {
  backNine,
  formatRelative,
  frontNine,
  relativeToPar,
  totalScore,
} from "../utils";
import { Avatar, Button, Card } from "./ui";

export const reactionMeta: Record<
  ReactionType,
  { emoji: string; label: string }
> = {
  bomb: { emoji: "💣", label: "Bombed Drive" },
  beach: { emoji: "🏖️", label: "Beach Trip" },
  lumberjack: { emoji: "🌲", label: "Lumberjack" },
  meltdown: { emoji: "🫠", label: "Meltdown" },
  fire: { emoji: "🔥", label: "Great Hole" },
  birdie: { emoji: "🐦", label: "Birdie" },
};

const palettes: Record<string, readonly [string, string]> = {
  "course-1": ["#446D59", "#0B2E22"],
  "course-2": ["#547A83", "#163A3E"],
  "course-3": ["#8A7455", "#3B3022"],
  "course-4": ["#667A58", "#293A24"],
};

export function ReactionBar({
  roundId,
  reactions,
  hole,
}: {
  roundId: string;
  reactions: Round["reactions"];
  hole?: number;
}) {
  const { react } = useApp();
  return (
    <View style={s.reactions}>
      {reactions.map((r) => (
        <Pressable
          key={r.type}
          onPress={() => react(roundId, r.type, hole)}
          accessibilityLabel={`${reactionMeta[r.type].label}, ${r.count}`}
          style={[s.reaction, r.reacted && s.reacted]}
        >
          <Text style={s.reactionText}>
            {reactionMeta[r.type].emoji}{" "}
            <Text style={s.reactionCount}>{r.count}</Text>
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function RoundCard({ round }: { round: Round }) {
  const router = useRouter();
  const { react } = useApp();
  const total = totalScore(round.holes);
  const rel = relativeToPar(round.holes);
  const palette = palettes[round.courseId] || (["#526D61", "#102B21"] as const);
  return (
    <Card style={s.card}>
      <LinearGradient colors={palette} style={s.hero}>
        <View style={s.glow} />
        <View style={s.fairway} />
        <View style={s.horizon} />
        <View style={s.topline}>
          <View style={s.person}>
            <Avatar user={round.user} size={42} />
            <View>
              <Text style={s.name}>{round.user.name}</Text>
              <Text style={s.time}>
                {round.playedAt} · {round.holes.length} holes
              </Text>
            </View>
          </View>
          <View style={s.mode}>
            <Text style={s.modeText}>
              {round.feedbackMode === "Roast Me"
                ? "🌶  ROAST ON"
                : round.feedbackMode.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={s.heroBottom}>
          <View>
            <Text style={s.course}>
              {round.course.replace(" Golf Course", "")}
            </Text>
            <Text style={s.location}>SAN FRANCISCO, CA</Text>
          </View>
          <View style={s.scoreWrap}>
            <Text style={s.score}>{total}</Text>
            <Text style={s.relative}>{formatRelative(rel)}</Text>
          </View>
        </View>
      </LinearGradient>
      <View style={s.body}>
        <View style={s.split}>
          <View>
            <Text style={s.splitLabel}>FRONT</Text>
            <Text style={s.splitValue}>{frontNine(round.holes)}</Text>
          </View>
          <View style={s.rule} />
          <View>
            <Text style={s.splitLabel}>BACK</Text>
            <Text style={s.splitValue}>
              {round.holes.length > 9 ? backNine(round.holes) : "—"}
            </Text>
          </View>
          <View style={s.storyMark}>
            <Ionicons name="sparkles" size={14} color={colors.forest2} />
            <Text style={s.storyLabel}>ROUND STORY</Text>
          </View>
        </View>
        <Text style={s.caption}>“{round.caption}”</Text>
        <ReactionBar roundId={round.id} reactions={round.reactions} />
        <View style={s.actions}>
          <Button
            label="View story"
            variant="secondary"
            icon="arrow-forward"
            onPress={() => router.push(`/round/${round.id}`)}
          />
          {round.feedbackMode === "Roast Me" && (
            <Pressable
              onPress={() => react(round.id, "meltdown")}
              style={s.roast}
            >
              <Ionicons name="flame" size={18} color={colors.coral} />
              <Text style={s.roastText}>Roast</Text>
            </Pressable>
          )}
          <View style={s.comment}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={18}
              color={colors.muted}
            />
            <Text style={s.commentText}>{round.comments.length}</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: 20,
    padding: 0,
    overflow: "hidden",
    borderRadius: radius.xl,
  },
  hero: {
    height: 196,
    padding: 15,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  glow: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(200,240,75,.17)",
    right: -20,
    top: -34,
  },
  horizon: {
    position: "absolute",
    width: "150%",
    height: 100,
    borderRadius: 200,
    backgroundColor: "rgba(255,255,255,.08)",
    bottom: -54,
    left: -60,
  },
  fairway: {
    position: "absolute",
    width: 100,
    height: 210,
    backgroundColor: "rgba(200,240,75,.10)",
    bottom: -105,
    left: "42%",
    transform: [{ rotate: "22deg" }],
    borderRadius: 60,
  },
  topline: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },
  person: { flexDirection: "row", gap: 9, alignItems: "center" },
  name: { fontSize: 14, fontWeight: "900", color: colors.white },
  time: { fontSize: 10, color: "rgba(255,255,255,.64)", marginTop: 2 },
  mode: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: "rgba(7,26,19,.48)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,.12)",
  },
  modeText: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.6,
    color: colors.lime,
  },
  heroBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    zIndex: 2,
  },
  course: {
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: -0.7,
    color: colors.white,
  },
  location: {
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.3,
    color: "rgba(255,255,255,.58)",
    marginTop: 4,
  },
  scoreWrap: { alignItems: "flex-end" },
  score: {
    fontSize: 52,
    lineHeight: 52,
    fontWeight: "900",
    letterSpacing: -2.2,
    color: colors.white,
  },
  relative: { fontSize: 15, fontWeight: "900", color: colors.lime },
  body: { padding: 16 },
  split: { flexDirection: "row", alignItems: "center" },
  splitLabel: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
  },
  splitValue: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 1,
  },
  rule: {
    width: 1,
    height: 25,
    backgroundColor: colors.line,
    marginHorizontal: 16,
  },
  storyMark: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.limeSoft,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  storyLabel: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.8,
    color: colors.forest,
  },
  caption: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: colors.ink,
    marginVertical: 15,
  },
  reactions: { flexDirection: "row", gap: 7, flexWrap: "wrap" },
  reaction: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: colors.canvas,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: "rgba(13,25,20,.06)",
  },
  reacted: { backgroundColor: colors.limeSoft, borderColor: colors.lime },
  reactionText: { fontSize: 13 },
  reactionCount: { fontWeight: "900", color: colors.ink },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    gap: 5,
  },
  roast: {
    height: 46,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  roastText: { fontSize: 13, fontWeight: "900", color: colors.ink },
  comment: {
    marginLeft: "auto",
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
  },
  commentText: { color: colors.muted, fontWeight: "800" },
});
