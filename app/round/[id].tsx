import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ReactionBar, reactionMeta } from "../../src/components/RoundCard";
import {
  Avatar,
  Button,
  Card,
  Chip,
  SectionTitle,
} from "../../src/components/ui";
import { useApp } from "../../src/context/AppContext";
import { colors, radius, spacing } from "../../src/theme";
import { ReactionType } from "../../src/types";
import {
  backNine,
  formatRelative,
  frontNine,
  generateMoments,
  relativeToPar,
  totalScore,
} from "../../src/utils";
export default function RoundDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { rounds, addComment, react } = useApp();
  const round = rounds.find((r) => r.id === id);
  const [selectedHole, setSelectedHole] = useState(1);
  const [text, setText] = useState("");
  if (!round)
    return (
      <View style={s.center}>
        <Text>Round not found.</Text>
        <Button label="Go back" onPress={() => router.back()} />
      </View>
    );
  const hole = round.holes.find((h) => h.hole === selectedHole)!;
  const submit = () => {
    if (!text.trim()) return;
    addComment(round.id, text.trim(), selectedHole);
    setText("");
  };
  const report = () =>
    Alert.alert(
      "Report this round?",
      "We’ll hide it while the club safety team reviews the report.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Report & hide",
          style: "destructive",
          onPress: () =>
            Alert.alert(
              "Reported",
              "Thanks. This content is now hidden for you.",
            ),
        },
      ],
    );
  return (
    <ScrollView style={s.screen}>
      <View style={s.nav}>
        <Pressable onPress={() => router.back()} style={s.navBtn}>
          <Ionicons name="chevron-back" size={23} color={colors.ink} />
        </Pressable>
        <Text style={s.navTitle}>Round details</Text>
        <Pressable onPress={report} style={s.navBtn}>
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.ink} />
        </Pressable>
      </View>
      <View style={s.content}>
        <View style={s.person}>
          <Avatar user={round.user} size={48} />
          <View>
            <Text style={s.name}>{round.user.name}</Text>
            <Text style={s.meta}>
              {round.course} · {round.playedAt}
            </Text>
          </View>
        </View>
        <Card style={s.hero}>
          <Text style={s.mode}>
            {round.feedbackMode === "Roast Me"
              ? "🌶 ROASTING IS ON"
              : round.feedbackMode.toUpperCase()}
          </Text>
          <View style={s.totalRow}>
            <Text style={s.total}>{totalScore(round.holes)}</Text>
            <Text style={s.over}>
              {formatRelative(relativeToPar(round.holes))}
            </Text>
          </View>
          <Text style={s.quote}>“{round.caption}”</Text>
          <View style={s.split}>
            <Text style={s.splitText}>
              FRONT <Text style={s.splitNum}>{frontNine(round.holes)}</Text>
            </Text>
            <View style={s.divider} />
            <Text style={s.splitText}>
              BACK{" "}
              <Text style={s.splitNum}>
                {round.holes.length > 9 ? backNine(round.holes) : "—"}
              </Text>
            </Text>
            <View style={s.divider} />
            <Text style={s.splitText}>
              HOLES <Text style={s.splitNum}>{round.holes.length}</Text>
            </Text>
          </View>
        </Card>
        <SectionTitle>Moments that defined it</SectionTitle>
        <View style={s.moments}>
          {generateMoments(round.holes).map((m, i) => (
            <View key={m} style={s.moment}>
              <Text style={s.momentEmoji}>
                {i === 0 ? "🫠" : i === 1 ? "📉" : "✨"}
              </Text>
              <Text style={s.momentText}>{m}</Text>
            </View>
          ))}
        </View>
        <SectionTitle>Scorecard</SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={s.scoreRow}>
              <View style={s.scoreLabel}>
                <Text style={s.th}>HOLE</Text>
              </View>
              {round.holes.map((h) => (
                <Pressable
                  key={h.hole}
                  onPress={() => setSelectedHole(h.hole)}
                  style={[s.cell, selectedHole === h.hole && s.cellActive]}
                >
                  <Text
                    style={[
                      s.th,
                      selectedHole === h.hole && { color: colors.white },
                    ]}
                  >
                    {h.hole}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={s.scoreRow}>
              <View style={s.scoreLabel}>
                <Text style={s.th}>PAR</Text>
              </View>
              {round.holes.map((h) => (
                <View key={h.hole} style={s.cell}>
                  <Text style={s.td}>{h.par}</Text>
                </View>
              ))}
            </View>
            <View style={s.scoreRow}>
              <View style={s.scoreLabel}>
                <Text style={s.th}>SCORE</Text>
              </View>
              {round.holes.map((h) => (
                <View key={h.hole} style={s.cell}>
                  <Text
                    style={[
                      s.td,
                      s.scoreColor,
                      h.score - h.par < 0
                        ? s.under
                        : h.score - h.par >= 2
                          ? s.bad
                          : null,
                    ]}
                  >
                    {h.score}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
        <Text style={s.help}>Tap any hole to react or comment</Text>
        <Card style={s.holeCard}>
          <View style={s.holeHead}>
            <View>
              <Text style={s.holeKicker}>HOLE {hole.hole}</Text>
              <Text style={s.holeTitle}>
                Par {hole.par} · Score {hole.score} ·{" "}
                {formatRelative(hole.score - hole.par)}
              </Text>
            </View>
            <Text style={s.holeEmoji}>
              {hole.score - hole.par >= 2
                ? "🫠"
                : hole.score - hole.par < 0
                  ? "🐦"
                  : "⛳️"}
            </Text>
          </View>
          <View style={s.allReactions}>
            {(Object.keys(reactionMeta) as ReactionType[]).map((type) => (
              <Pressable
                key={type}
                onPress={() => react(round.id, type, hole.hole)}
                style={s.reactionChoice}
              >
                <Text style={{ fontSize: 19 }}>{reactionMeta[type].emoji}</Text>
              </Pressable>
            ))}
          </View>
          <ReactionBar
            roundId={round.id}
            reactions={hole.reactions || []}
            hole={hole.hole}
          />
          {(hole.comments || []).map((c) => (
            <View key={c.id} style={s.comment}>
              <Avatar user={c.user} size={30} />
              <View style={s.bubble}>
                <Text style={s.commentName}>{c.user.name}</Text>
                <Text style={s.commentText}>{c.text}</Text>
              </View>
            </View>
          ))}
          <View style={s.composer}>
            <TextInput
              value={text}
              onChangeText={setText}
              onSubmitEditing={submit}
              placeholder={`Comment on hole ${hole.hole}…`}
              style={s.commentInput}
            />
            <Pressable onPress={submit} style={s.send}>
              <Ionicons name="arrow-up" color={colors.white} size={18} />
            </Pressable>
          </View>
        </Card>
        <SectionTitle>Friendly awards</SectionTitle>
        <View style={s.awards}>
          <Card style={s.award}>
            <Text style={s.awardEmoji}>🏖️</Text>
            <Text style={s.awardName}>Sand Specialist</Text>
            <Text style={s.awardSub}>3 beach trips</Text>
          </Card>
          <Card style={s.award}>
            <Text style={s.awardEmoji}>🛟</Text>
            <Text style={s.awardName}>Back-Nine Survivor</Text>
            <Text style={s.awardSub}>Lived to post it</Text>
          </Card>
        </View>
        <SectionTitle>Round reactions</SectionTitle>
        <ReactionBar roundId={round.id} reactions={round.reactions} />
        <SectionTitle>Comments</SectionTitle>
        {round.comments.map((c) => (
          <View key={c.id} style={s.comment}>
            <Avatar user={c.user} size={34} />
            <View style={s.bubble}>
              <Text style={s.commentName}>{c.user.name}</Text>
              <Text style={s.commentText}>{c.text}</Text>
            </View>
          </View>
        ))}
        <Button
          label="Report or hide this round"
          variant="ghost"
          icon="flag-outline"
          onPress={report}
        />
        <View style={{ height: 32 }} />
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 20 },
  nav: {
    height: 62,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  navTitle: { fontSize: 16, fontWeight: "900", color: colors.ink },
  content: { paddingHorizontal: spacing.lg },
  person: {
    flexDirection: "row",
    gap: 11,
    alignItems: "center",
    marginBottom: 14,
  },
  name: { fontSize: 17, fontWeight: "900", color: colors.ink },
  meta: { fontSize: 12, color: colors.muted, marginTop: 2 },
  hero: { backgroundColor: colors.forest, marginBottom: 24 },
  mode: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.1,
    color: colors.lime,
  },
  totalRow: { flexDirection: "row", alignItems: "baseline", marginTop: 8 },
  total: {
    fontSize: 52,
    fontWeight: "900",
    letterSpacing: -2,
    color: colors.white,
  },
  over: { fontSize: 21, color: colors.lime, fontWeight: "800", marginLeft: 9 },
  quote: {
    fontSize: 16,
    lineHeight: 22,
    color: colors.white,
    fontWeight: "600",
    marginVertical: 12,
  },
  split: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,.18)",
    paddingTop: 13,
  },
  splitText: { flex: 1, color: "#BACBC3", fontSize: 10, fontWeight: "800" },
  splitNum: { fontSize: 15, color: colors.white },
  divider: {
    height: 24,
    width: 1,
    backgroundColor: "rgba(255,255,255,.18)",
    marginHorizontal: 10,
  },
  moments: { gap: 8, marginBottom: 24 },
  moment: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 13,
  },
  momentEmoji: { fontSize: 21 },
  momentText: { fontSize: 13, fontWeight: "700", color: colors.ink, flex: 1 },
  scoreRow: { flexDirection: "row" },
  scoreLabel: {
    width: 55,
    height: 42,
    justifyContent: "center",
    paddingLeft: 4,
  },
  cell: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },
  cellActive: { backgroundColor: colors.forest },
  th: { fontSize: 10, fontWeight: "900", color: colors.muted },
  td: { fontSize: 14, fontWeight: "800", color: colors.ink },
  scoreColor: {
    width: 28,
    height: 28,
    textAlign: "center",
    paddingTop: 5,
    borderRadius: 14,
  },
  under: { backgroundColor: colors.limeSoft, color: colors.lime },
  bad: { backgroundColor: "#351B16", color: colors.danger },
  help: { fontSize: 11, color: colors.muted, marginTop: 7, marginBottom: 16 },
  holeCard: { marginBottom: 24 },
  holeHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  holeKicker: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.forest2,
  },
  holeTitle: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 3,
  },
  holeEmoji: { fontSize: 28 },
  allReactions: { flexDirection: "row", gap: 7, marginTop: 14 },
  reactionChoice: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.canvas,
    alignItems: "center",
    justifyContent: "center",
  },
  comment: { flexDirection: "row", gap: 9, marginTop: 12 },
  bubble: {
    flex: 1,
    backgroundColor: colors.canvas,
    borderRadius: radius.md,
    padding: 10,
  },
  commentName: { fontSize: 11, fontWeight: "900", color: colors.ink },
  commentText: {
    fontSize: 13,
    color: colors.ink,
    lineHeight: 18,
    marginTop: 2,
  },
  composer: { flexDirection: "row", gap: 8, marginTop: 14 },
  commentInput: {
    flex: 1,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: colors.canvas,
    paddingHorizontal: 14,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  awards: { flexDirection: "row", gap: 10, marginBottom: 24 },
  award: { flex: 1, alignItems: "center", padding: 14 },
  awardEmoji: { fontSize: 27 },
  awardName: {
    fontSize: 12,
    fontWeight: "900",
    color: colors.ink,
    textAlign: "center",
    marginTop: 6,
  },
  awardSub: { fontSize: 10, color: colors.muted, marginTop: 3 },
});
