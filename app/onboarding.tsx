import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Chip } from "../src/components/ui";
import { useApp } from "../src/context/AppContext";
import { colors, radius, spacing } from "../src/theme";
export default function Onboarding() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const finish = () => {
    completeOnboarding();
    router.replace("/");
  };
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.brand}>
        <View style={s.mark}>
          <Ionicons name="golf" size={31} color={colors.lime} />
        </View>
        <Text style={s.logo}>Double Bogey Club</Text>
      </View>
      {step === 0 ? (
        <>
          <Text style={s.title}>Golf is better with a good story.</Text>
          <Text style={s.body}>
            Share the chaos, roast your friends, and find people who play like
            you do.
          </Text>
          <View style={s.hero}>
            <Text style={s.heroEmoji}>⛳️</Text>
            <Text style={s.heroText}>
              Your rounds deserve more than a score.
            </Text>
          </View>
          <Button
            label="Set up my golf profile"
            onPress={() => setStep(1)}
            icon="arrow-forward"
          />
        </>
      ) : (
        <>
          <Text style={s.kicker}>QUICK PROFILE</Text>
          <Text style={s.title}>What’s your golf vibe?</Text>
          <Text style={s.label}>Typical score</Text>
          <View style={s.row}>
            <Chip label="80–90" />
            <Chip label="90–100" active />
            <Chip label="100+" />
          </View>
          <Text style={s.label}>How you like to play</Text>
          <View style={s.row}>
            <Chip label="Casual" active />
            <Chip label="Competitive" />
            <Chip label="Both" />
          </View>
          <Text style={s.label}>Getting around</Text>
          <View style={s.row}>
            <Chip label="Walking" active />
            <Chip label="Riding" />
          </View>
          <View style={s.note}>
            <Ionicons name="shield-checkmark" size={20} color={colors.forest} />
            <Text style={s.noteText}>
              Your exact age and future tee times stay private.
            </Text>
          </View>
          <Button
            label="Enter the clubhouse"
            onPress={finish}
            icon="checkmark"
          />
        </>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  page: {
    flexGrow: 1,
    backgroundColor: colors.canvas,
    padding: spacing.xl,
    paddingTop: 70,
    justifyContent: "center",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 40,
  },
  mark: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { fontSize: 18, fontWeight: "900", color: colors.forest },
  title: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: "900",
    letterSpacing: -1.4,
    color: colors.ink,
  },
  body: {
    fontSize: 17,
    lineHeight: 25,
    color: colors.muted,
    marginTop: 16,
    marginBottom: 30,
  },
  hero: {
    height: 190,
    borderRadius: radius.lg,
    backgroundColor: "#DCE8D4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    padding: 24,
  },
  heroEmoji: { fontSize: 58 },
  heroText: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.forest,
    marginTop: 14,
    textAlign: "center",
  },
  kicker: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1.3,
    color: colors.forest2,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 24,
    marginBottom: 10,
  },
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.sand,
    padding: 14,
    borderRadius: radius.md,
    marginVertical: 28,
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
    fontWeight: "600",
  },
});
