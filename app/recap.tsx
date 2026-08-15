import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card } from "../src/components/ui";
import { recap } from "../src/data";
import { colors, radius, spacing } from "../src/theme";
const items = [
  ["⛳️", "Rounds played", `${recap.rounds} across your clubs`],
  ["🔥", "Best round", recap.bestRound],
  ["🫠", "Worst blow-up", recap.blowUp],
  ["👏", "Most reactions", recap.reactions],
  ["📈", "Most improved", recap.improved],
  ["😂", "Funniest comment", recap.funniest],
];
export default function Recap() {
  const router = useRouter();
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.page}>
      <View style={s.top}>
        <Pressable onPress={() => router.back()} style={s.close}>
          <Ionicons name="close" size={22} color={colors.ink} />
        </Pressable>
        <Text style={s.kicker}>WEEKLY CLUBHOUSE RECAP</Text>
        <Text style={s.title}>A week of highs,{`\n`}mostly highs.</Text>
        <Text style={s.subtitle}>August 10–16 · Bay Area crew</Text>
      </View>
      <View style={s.grid}>
        {items.map(([emoji, label, value], i) => (
          <Card key={label} style={[s.item, i === 0 && s.wide]}>
            <Text style={s.emoji}>{emoji}</Text>
            <Text style={s.label}>{label.toUpperCase()}</Text>
            <Text style={s.value}>{value}</Text>
          </Card>
        ))}
      </View>
      <Card style={s.upcoming}>
        <View style={s.upIcon}>
          <Ionicons name="calendar" size={23} color={colors.lime} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.upLabel}>UP NEXT</Text>
          <Text style={s.upValue}>{recap.upcoming}</Text>
          <Text style={s.hidden}>Exact time revealed after acceptance</Text>
        </View>
      </Card>
      <Text style={s.foot}>
        This is an in-app preview. No emails or notifications are sent yet.
      </Text>
      <Button
        label="Back to the clubhouse"
        onPress={() => router.back()}
        icon="arrow-back"
      />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  page: { padding: spacing.lg, paddingTop: 28 },
  top: {
    backgroundColor: colors.forest,
    borderRadius: radius.lg,
    padding: 24,
    marginBottom: 12,
  },
  close: {
    alignSelf: "flex-end",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  kicker: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.3,
    color: colors.lime,
    marginTop: 20,
  },
  title: {
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "900",
    letterSpacing: -1.2,
    color: colors.white,
    marginTop: 8,
  },
  subtitle: { fontSize: 12, color: "#C5D2CC", marginTop: 10 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  item: { width: "48%", minHeight: 145 },
  wide: { width: "100%", minHeight: 120 },
  emoji: { fontSize: 25 },
  label: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
    marginTop: 10,
  },
  value: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 5,
  },
  upcoming: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    backgroundColor: colors.forest,
    marginTop: 10,
  },
  upIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  upLabel: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.lime,
  },
  upValue: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.white,
    marginTop: 3,
  },
  hidden: { fontSize: 10, color: "#B9C8C1", marginTop: 3 },
  foot: {
    fontSize: 11,
    lineHeight: 17,
    color: colors.muted,
    textAlign: "center",
    marginVertical: 18,
  },
});
