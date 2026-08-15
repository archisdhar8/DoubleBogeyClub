import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Card, Chip, Pill, SectionTitle, Stat, StatusBanner } from "../../src/components/ui";
import { useApp } from "../../src/context/AppContext";
import { users } from "../../src/data";
import { useGolf } from "../../src/features/golf/golf-context";
import { colors, radius, spacing, typography } from "../../src/theme";
import { FeedbackMode, Round } from "../../src/types";
import { golfRepository } from "../../src/repositories/golf-repository";

const feedbackModes: FeedbackMode[] = ["Friendly Banter", "Serious Feedback", "Roast Me", "Private"];

export default function RoundSummary() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, markSynced } = useGolf();
  const { publishRound } = useApp();
  const [caption, setCaption] = useState("GPS on. Expectations off. A proper Double Bogey Club round.");
  const [feedbackMode, setFeedbackMode] = useState<FeedbackMode>("Friendly Banter");
  const [shared, setShared] = useState(false);

  const metrics = useMemo(() => {
    if (!session) return null;
    const played = session.scores.filter((score) => score.strokes > 0);
    const fairways = played.filter((score) => score.fairway !== "na");
    const score = played.reduce((sum, hole) => sum + hole.strokes + hole.penalties, 0);
    const par = played.reduce((sum, hole) => sum + hole.par, 0);
    return {
      score,
      relative: score - par,
      putts: played.reduce((sum, hole) => sum + hole.putts, 0),
      fairwaysHit: fairways.filter((hole) => hole.fairway === "hit").length,
      fairwaysEligible: fairways.length,
      gir: played.filter((hole) => hole.gir).length,
      trackedShots: session.shots.length,
    };
  }, [session]);

  if (!session || !metrics) {
    return <View style={s.missing}><Text style={s.title}>No round to summarize</Text><Button label="Back to Golf" onPress={() => router.replace("/golf")} /></View>;
  }
  const completedSession = session;
  const completedMetrics = metrics;

  async function save(share: boolean) {
    const round: Round = {
      id: completedSession.id,
      user: users[0],
      courseId: completedSession.course.id,
      course: completedSession.course.name,
      playedAt: "Now",
      caption,
      feedbackMode: share ? feedbackMode : "Private",
      holes: completedSession.scores.map((score) => ({ hole: score.hole, par: score.par, score: score.strokes + score.penalties, reactions: [], comments: [] })),
      reactions: [],
      comments: [],
      invitedFriendIds: completedSession.match.participants.filter((player) => player.id !== "me").map((player) => player.id),
      gpsSessionId: completedSession.id,
      metrics: {
        putts: completedMetrics.putts,
        fairwaysHit: completedMetrics.fairwaysHit,
        fairwaysEligible: completedMetrics.fairwaysEligible,
        gir: completedMetrics.gir,
        trackedShots: completedMetrics.trackedShots,
      },
      matchSummary: {
        format: completedSession.match.format,
        stakePoints: completedSession.match.stake.points,
        prize: completedSession.match.stake.prize,
        players: completedSession.match.participants.map((player) => player.name),
      },
    };
    const synced = await golfRepository.saveCompletedSession(completedSession, round, share).catch(() => false);
    publishRound(round);
    if (synced) markSynced();
    setShared(share);
    if (!share) router.replace("/golf");
  }

  if (shared) {
    return (
      <View style={s.success}>
        <View style={s.successIcon}><Ionicons name="checkmark" size={42} color={colors.night} /></View>
        <Text style={s.successTitle}>Round shared.</Text>
        <Text style={s.successBody}>The score, GPS stats, friendly match, and round story are now part of your clubhouse feed.</Text>
        <Button label="See it in the clubhouse" icon="home" onPress={() => router.replace("/")} size="lg" />
        <Button label="Back to Golf" variant="ghost" onPress={() => router.replace("/golf")} />
      </View>
    );
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.page, { paddingTop: insets.top + spacing.md }]}>
      <View style={s.nav}><Pressable onPress={() => router.replace("/golf/active")} style={s.close}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable><Pill label={session.status === "syncPending" ? "SAVED ON DEVICE" : session.status.toUpperCase()} tone="success" icon="cloud-done" /></View>
      <Text style={s.eyebrow}>ROUND COMPLETE</Text>
      <Text style={s.title}>{session.course.name}</Text>
      <Text style={s.meta}>{session.tee.name} tees · {session.scores.length} holes · {session.match.format}</Text>

      <Card variant="raised" style={s.hero}>
        <View><Text style={s.heroLabel}>FINAL SCORE</Text><View style={s.scoreRow}><Text style={s.score}>{metrics.score}</Text><Text style={s.relative}>{metrics.relative === 0 ? "E" : metrics.relative > 0 ? `+${metrics.relative}` : metrics.relative}</Text></View></View>
        <Ionicons name="golf" size={48} color={colors.lime} />
      </Card>

      <View style={s.stats}><Stat label="Putts" value={metrics.putts} /><Stat label="Fairways" value={`${metrics.fairwaysHit}/${metrics.fairwaysEligible}`} /><Stat label="GIR" value={`${metrics.gir}/${session.scores.length}`} emphasis /></View>
      <View style={s.stats}><Stat label="Tracked shots" value={metrics.trackedShots} /><Stat label="Suggestions dismissed" value={session.rejectedCandidates} /><Stat label="Players" value={session.match.participants.length} /></View>

      <SectionTitle>Friendly round</SectionTitle>
      <Card style={s.match}>
        <View style={s.matchIcon}><Ionicons name="trophy" size={24} color={colors.lime} /></View>
        <View style={s.matchCopy}><Text style={s.matchTitle}>{session.match.format}</Text><Text style={s.matchMeta}>{session.match.participants.map((player) => player.name.split(" ")[0]).join(" · ")}</Text><Text style={s.matchMeta}>{session.match.stake.points} virtual points · {session.match.stake.prize}</Text></View>
      </Card>

      <SectionTitle>Tell the story</SectionTitle>
      <TextInput value={caption} onChangeText={setCaption} multiline maxLength={240} style={s.caption} placeholder="How did the round really go?" placeholderTextColor={colors.muted} />
      <View style={s.chips}>{feedbackModes.map((mode) => <Chip key={mode} label={mode} active={feedbackMode === mode} onPress={() => setFeedbackMode(mode)} />)}</View>
      <StatusBanner title="Privacy follows the post" message="Choosing Private saves this round to your profile without adding it to the social feed." />
      <Button label={feedbackMode === "Private" ? "Save private round" : "Save and share to feed"} icon={feedbackMode === "Private" ? "lock-closed" : "paper-plane"} size="lg" onPress={() => save(feedbackMode !== "Private")} />
      <Button label="Save without sharing" variant="ghost" onPress={() => save(false)} />
      <Text style={s.attribution}>{session.course.attribution.text}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  page: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, backgroundColor: colors.canvas, padding: spacing.xl },
  nav: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  eyebrow: { ...typography.caption, color: colors.lime, fontWeight: "900", letterSpacing: 1.4, marginTop: spacing.md },
  title: { ...typography.title },
  meta: { ...typography.body, color: colors.muted },
  hero: { minHeight: 150, flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: colors.limeSoft },
  heroLabel: { ...typography.caption, color: colors.lime, fontWeight: "900", letterSpacing: 1.2 },
  scoreRow: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  score: { ...typography.yardage, fontSize: 64, lineHeight: 70 },
  relative: { ...typography.heading, color: colors.lime },
  stats: { flexDirection: "row", gap: spacing.sm },
  match: { flexDirection: "row", gap: spacing.md, alignItems: "center" },
  matchIcon: { width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center" },
  matchCopy: { flex: 1, gap: 3 },
  matchTitle: { ...typography.heading, fontSize: 17 },
  matchMeta: { ...typography.caption },
  caption: { minHeight: 116, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, color: colors.ink, fontSize: 16, lineHeight: 23, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  attribution: { ...typography.caption, textAlign: "center" },
  success: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas, padding: spacing.xl, gap: spacing.lg },
  successIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center" },
  successTitle: { ...typography.display, textAlign: "center" },
  successBody: { ...typography.body, color: colors.muted, textAlign: "center", maxWidth: 340 },
});
