import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card, Pill, ScreenHeader, SectionTitle, Stat, StatusBanner } from "../../src/components/ui";
import { useGolf } from "../../src/features/golf/golf-context";
import { colors, radius, spacing, typography } from "../../src/theme";

export default function GolfHub() {
  const router = useRouter();
  const { session } = useGolf();
  const active = session && ["active", "paused"].includes(session.status);
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <ScreenHeader
        eyebrow="ON-COURSE"
        title="Golf"
        subtitle="Live yardages, smarter shot tracking, and friendly competition."
        action={<View style={s.liveIcon}><Ionicons name="navigate" color={colors.lime} size={21} /></View>}
      />
      <View style={s.page}>
        {active ? (
          <StatusBanner
            title={`Round in progress · Hole ${session.currentHole}`}
            message={`${session.course.name} · ${session.tee.name} tees`}
            tone="success"
            action={<Pressable onPress={() => router.push("/golf/active")} style={s.bannerArrow}><Ionicons name="arrow-forward" color={colors.night} size={18} /></Pressable>}
          />
        ) : null}
        <Card variant="raised" style={s.hero}>
          <View style={s.heroTop}>
            <Pill label="GPS + SHOT SUGGESTIONS" tone="accent" icon="sparkles" />
            <Ionicons name="golf" size={42} color={colors.lime} />
          </View>
          <Text style={s.heroTitle}>Know the number.{`\n`}Commit to the shot.</Text>
          <Text style={s.heroBody}>Satellite maps, front-center-back yardages, hazard distances, score entry, and confirmation-only automatic shot suggestions.</Text>
          <Button
            label={active ? "Resume active round" : "Find a course"}
            icon={active ? "play" : "search"}
            size="lg"
            onPress={() => router.push(active ? "/golf/active" : "/golf/course-search")}
          />
        </Card>

        <View style={s.stats}>
          <Stat label="Rounds" value="12" />
          <Stat label="Avg score" value="94" emphasis />
          <Stat label="GIR" value="31%" />
        </View>

        <SectionTitle>Play together</SectionTitle>
        <Pressable onPress={() => router.push("/play")}>
          <Card style={s.featureRow}>
            <View style={s.featureIcon}><Ionicons name="people" size={22} color={colors.lime} /></View>
            <View style={s.featureCopy}>
              <Text style={s.featureTitle}>Friendly rounds</Text>
              <Text style={s.featureBody}>Match Play, Skins, Nassau, Wolf, and virtual stakes with your crew.</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Card>
        </Pressable>

        <SectionTitle>Built for the course</SectionTitle>
        <View style={s.grid}>
          {[
            ["map", "Satellite GPS", "Tap anywhere for instant distance"],
            ["locate", "Smart shots", "Suggestions you always confirm"],
            ["cloud-offline", "Offline first", "Score even with weak signal"],
            ["chatbubbles", "Share it", "Publish the story to your feed"],
          ].map(([icon, title, body]) => (
            <Card key={title} style={s.gridCard} variant="outline">
              <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={21} color={colors.lime} />
              <Text style={s.gridTitle}>{title}</Text>
              <Text style={s.gridBody}>{body}</Text>
            </Card>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingBottom: spacing.xxl },
  page: { paddingHorizontal: spacing.lg, gap: spacing.xl },
  liveIcon: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.forest2 },
  bannerArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.lime, alignItems: "center", justifyContent: "center" },
  hero: { gap: spacing.lg, backgroundColor: colors.cardRaised, overflow: "hidden" },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heroTitle: { ...typography.title, fontSize: 31, lineHeight: 35 },
  heroBody: { ...typography.body, color: colors.muted },
  stats: { flexDirection: "row", gap: spacing.sm },
  featureRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  featureIcon: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center" },
  featureCopy: { flex: 1, gap: 3 },
  featureTitle: { ...typography.heading, fontSize: 17 },
  featureBody: { ...typography.caption },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  gridCard: { width: "48.5%", minHeight: 138, gap: spacing.sm, backgroundColor: colors.surfaceMuted },
  gridTitle: { ...typography.label, marginTop: spacing.xs },
  gridBody: { ...typography.caption },
});
