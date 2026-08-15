import Ionicons from "@expo/vector-icons/Ionicons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar, Button, Card, Chip, Pill, SectionTitle, StatusBanner } from "../../src/components/ui";
import { users } from "../../src/data";
import { getCourse } from "../../src/features/golf/course-provider";
import { useGolf } from "../../src/features/golf/golf-context";
import { CourseSummary, MatchFormat } from "../../src/features/golf/types";
import { colors, radius, spacing, typography } from "../../src/theme";

const formats: MatchFormat[] = ["Stroke Play", "Match Play", "Skins", "Nassau", "Wolf"];
const prizes = ["Bragging rights", "Buy the drinks", "Winner picks next course"] as const;

export default function RoundSetup() {
  const params = useLocalSearchParams<Record<string, string>>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { beginRound } = useGolf();
  const [teeId, setTeeId] = useState("");
  const [format, setFormat] = useState<MatchFormat>("Stroke Play");
  const [players, setPlayers] = useState(["me"]);
  const [stakePoints, setStakePoints] = useState(10);
  const [prize, setPrize] = useState<(typeof prizes)[number]>("Bragging rights");

  const summary: CourseSummary = {
    id: params.id,
    name: params.name,
    city: params.city,
    state: params.state,
    center: { latitude: Number(params.lat), longitude: Number(params.lng) },
    par: Number(params.par),
    holes: Number(params.holes),
    type: params.type,
    geometryReady: params.demo === "1",
    attribution: params.demo === "1"
      ? { provider: "Double Bogey Club Demo", license: "Demo data", text: "Synthetic geometry for product testing — not for real play." }
      : { provider: "OpenGolfAPI", license: "ODbL-1.0", text: "OpenGolfAPI, ODbL 1.0 · © OpenStreetMap contributors", url: "https://opengolfapi.org/attribution" },
  };
  const course = useQuery({ queryKey: ["course", summary.id], queryFn: ({ signal }) => getCourse(summary, signal) });
  const uniqueTees = useMemo(() => {
    const seen = new Set<string>();
    return (course.data?.tees ?? []).filter((tee) => {
      const key = `${tee.name}:${tee.yardage}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 8);
  }, [course.data]);
  const selectedTee = uniqueTees.find((tee) => tee.id === teeId) ?? uniqueTees[0];

  function togglePlayer(id: string) {
    if (id === "me") return;
    setPlayers((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function start() {
    if (!course.data || !selectedTee || !course.data.geometryReady) return;
    beginRound(course.data, selectedTee, {
      format,
      participants: users.filter((user) => players.includes(user.id)).map((user) => ({ id: user.id, name: user.name, initials: user.initials, guest: false })),
      stake: { points: stakePoints, prize },
    });
    router.replace("/golf/active");
  }

  if (course.isLoading) return <View style={s.loading}><ActivityIndicator size="large" color={colors.lime} /><Text style={s.loadingText}>Downloading course data…</Text></View>;

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} style={s.back}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable>
        <View style={s.headerCopy}><Text style={s.eyebrow}>ROUND SETUP</Text><Text style={s.title}>{summary.name}</Text><Text style={s.meta}>{summary.city}, {summary.state} · Par {summary.par}</Text></View>
      </View>
      <ScrollView contentContainerStyle={s.page}>
        {course.error ? <StatusBanner title="Course data unavailable" message="This course has not been downloaded and the network request failed." tone="danger" /> : null}
        {course.data && !course.data.geometryReady ? (
          <StatusBanner title="Scorecard available, GPS geometry missing" message="OpenGolfAPI does not currently have tee and green coordinates for this course. Choose the DBC GPS Demo Course to test live GPS safely." tone="warning" />
        ) : null}
        {course.data?.geometryReady ? <StatusBanner title="Downloaded and GPS ready" message="Course data is cached for weak-signal and offline play." tone="success" /> : null}

        <SectionTitle>Select tees</SectionTitle>
        <View style={s.teeList}>
          {uniqueTees.map((tee) => {
            const active = selectedTee?.id === tee.id;
            return (
              <Pressable key={tee.id} onPress={() => setTeeId(tee.id)} style={[s.tee, active && s.teeActive]}>
                <View style={[s.teeDot, { backgroundColor: tee.color.startsWith("#") ? tee.color : tee.color }]} />
                <Text style={[s.teeName, active && s.teeNameActive]}>{tee.name}</Text>
                <Text style={[s.teeYards, active && s.teeNameActive]}>{tee.yardage.toLocaleString()} yds</Text>
                {tee.rating ? <Text style={s.teeRating}>{tee.rating} / {tee.slope}</Text> : null}
              </Pressable>
            );
          })}
        </View>

        <SectionTitle>Add players</SectionTitle>
        <Card style={s.players}>
          {users.slice(0, 4).map((user) => {
            const active = players.includes(user.id);
            return (
              <Pressable key={user.id} onPress={() => togglePlayer(user.id)} style={s.player}>
                <Avatar user={user} size={42} />
                <View style={s.playerCopy}><Text style={s.playerName}>{user.name}{user.id === "me" ? " · You" : ""}</Text><Text style={s.playerMeta}>{user.id === "me" ? "Round host" : active ? "Playing" : "Tap to invite"}</Text></View>
                <Ionicons name={active ? "checkmark-circle" : "add-circle-outline"} size={24} color={active ? colors.lime : colors.muted} />
              </Pressable>
            );
          })}
        </Card>

        <SectionTitle>Game format</SectionTitle>
        <View style={s.chips}>{formats.map((item) => <Chip key={item} label={item} active={format === item} onPress={() => setFormat(item)} />)}</View>

        <SectionTitle>Virtual stakes</SectionTitle>
        <Card style={s.stakes}>
          <View style={s.stakeTop}>
            <View><Text style={s.stakeLabel}>POINTS</Text><Text style={s.stakeValue}>{stakePoints}</Text></View>
            <View style={s.stepper}>
              <Pressable onPress={() => setStakePoints(Math.max(0, stakePoints - 5))} style={s.step}><Ionicons name="remove" size={20} color={colors.ink} /></Pressable>
              <Pressable onPress={() => setStakePoints(Math.min(100, stakePoints + 5))} style={s.step}><Ionicons name="add" size={20} color={colors.ink} /></Pressable>
            </View>
          </View>
          <View style={s.chips}>{prizes.map((item) => <Chip key={item} label={item} active={prize === item} onPress={() => setPrize(item)} />)}</View>
          <Pill label="NO MONEY MOVES THROUGH THE APP" tone="neutral" icon="shield-checkmark" />
        </Card>

        <Button label="Start GPS round" icon="navigate" size="lg" disabled={!course.data?.geometryReady || !selectedTee} onPress={start} />
        {!course.data?.geometryReady ? <Button label="Open score-only friendly round" variant="ghost" onPress={() => router.replace("/play")} /> : null}
        <Text style={s.attribution}>{course.data?.attribution.text ?? summary.attribution.text}</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, backgroundColor: colors.canvas },
  loadingText: { ...typography.body, color: colors.muted },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  headerCopy: { flex: 1 },
  eyebrow: { ...typography.caption, color: colors.lime, fontWeight: "900", letterSpacing: 1.1 },
  title: { ...typography.heading, fontSize: 22 },
  meta: { ...typography.caption },
  page: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxxl },
  teeList: { gap: spacing.sm },
  tee: { minHeight: 58, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.card, flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.md, gap: spacing.sm },
  teeActive: { backgroundColor: colors.limeSoft, borderColor: colors.lime },
  teeDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.line },
  teeName: { ...typography.label, width: 76 },
  teeNameActive: { color: colors.lime },
  teeYards: { ...typography.label, flex: 1, fontVariant: ["tabular-nums"] },
  teeRating: { ...typography.caption },
  players: { paddingVertical: spacing.xs },
  player: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: spacing.sm },
  playerCopy: { flex: 1 },
  playerName: { ...typography.label },
  playerMeta: { ...typography.caption },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  stakes: { gap: spacing.lg },
  stakeTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stakeLabel: { ...typography.caption, fontWeight: "900", letterSpacing: 1 },
  stakeValue: { ...typography.title, color: colors.lime, fontVariant: ["tabular-nums"] },
  stepper: { flexDirection: "row", gap: spacing.sm },
  step: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.cardRaised, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  attribution: { ...typography.caption, textAlign: "center" },
});
