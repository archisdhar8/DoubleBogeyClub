import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { RoundCard } from "../../src/components/RoundCard";
import { Avatar, ScreenHeader } from "../../src/components/ui";
import { useApp } from "../../src/context/AppContext";
import { users } from "../../src/data";
import { colors, radius, spacing } from "../../src/theme";
import { visibleRounds } from "../../src/utils";

export default function Home() {
  const { rounds } = useApp();
  const router = useRouter();
  return (
    <ScrollView
      style={s.screen}
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        <RefreshControl
          refreshing={false}
          onRefresh={() => {}}
          tintColor={colors.forest}
        />
      }
    >
      <ScreenHeader
        eyebrow="Friday · San Francisco"
        title="The clubhouse"
        action={
          <Pressable style={s.bell}>
            <Ionicons name="notifications" size={19} color={colors.lime} />
            <View style={s.alertDot} />
          </Pressable>
        }
      />
      <View style={s.storyRow}>
        <Pressable style={s.yourStory}>
          <View style={s.addStory}>
            <Ionicons name="add" size={19} color={colors.night} />
          </View>
          <Text style={s.storyName}>Your round</Text>
        </Pressable>
        {users.slice(1).map((u, i) => (
          <View key={u.id} style={s.story}>
            <View style={[s.storyRing, i < 2 && s.storyRingLive]}>
              <Avatar user={u} size={51} />
            </View>
            <Text style={s.storyName}>{u.name.split(" ")[0]}</Text>
            {i < 2 && <Text style={s.playing}>PLAYING</Text>}
          </View>
        ))}
      </View>
      <Pressable onPress={() => router.push("/recap")}>
        <LinearGradient
          colors={["#173E30", colors.night]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.recap}
        >
          <View style={s.recapGlow} />
          <View style={s.recapIcon}>
            <Ionicons name="sparkles" size={21} color={colors.lime} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.recapLabel}>THE WEEKLY DROP</Text>
            <Text style={s.recapText}>7 rounds. One PB. Zero apologies.</Text>
            <Text style={s.recapSub}>Your crew’s recap is ready</Text>
          </View>
          <View style={s.recapArrow}>
            <Ionicons name="arrow-forward" size={18} color={colors.night} />
          </View>
        </LinearGradient>
      </Pressable>
      <View style={s.feedTitle}>
        <View>
          <Text style={s.feedEyebrow}>FROM YOUR CREW</Text>
          <Text style={s.feed}>Round stories</Text>
        </View>
        <View style={s.filter}>
          <Ionicons name="options" size={15} color={colors.forest} />
          <Text style={s.filterText}>Latest</Text>
        </View>
      </View>
      {visibleRounds(rounds).map((r) => (
        <RoundCard key={r.id} round={r} />
      ))}
      <View style={{ height: 28 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  bell: {
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: colors.night,
    alignItems: "center",
    justifyContent: "center",
  },
  alertDot: {
    position: "absolute",
    right: 9,
    top: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.coral,
    borderWidth: 1,
    borderColor: colors.night,
  },
  storyRow: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    gap: 13,
    marginBottom: 20,
  },
  yourStory: { alignItems: "center", width: 58 },
  addStory: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: colors.card,
  },
  story: { alignItems: "center", width: 58 },
  storyRing: {
    width: 57,
    height: 57,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.line,
  },
  storyRingLive: { borderColor: colors.lime, backgroundColor: colors.limeSoft },
  storyName: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.ink,
    marginTop: 5,
  },
  playing: {
    fontSize: 6,
    fontWeight: "900",
    letterSpacing: 0.6,
    color: colors.success,
    marginTop: 2,
  },
  recap: {
    marginHorizontal: spacing.lg,
    borderRadius: radius.xl,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    overflow: "hidden",
  },
  recapGlow: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(200,240,75,.09)",
    right: -18,
    top: -50,
  },
  recapIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,.09)",
    alignItems: "center",
    justifyContent: "center",
  },
  recapLabel: {
    color: colors.lime,
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.3,
  },
  recapText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "900",
    marginTop: 4,
  },
  recapSub: { fontSize: 9, color: "rgba(255,255,255,.5)", marginTop: 3 },
  recapArrow: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  feedTitle: {
    paddingHorizontal: spacing.lg,
    marginTop: 26,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "flex-end",
  },
  feedEyebrow: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1.2,
    color: colors.forest2,
  },
  feed: {
    fontSize: 23,
    fontWeight: "900",
    letterSpacing: -0.7,
    color: colors.ink,
    marginTop: 2,
  },
  filter: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
  },
  filterText: { fontSize: 10, fontWeight: "900", color: colors.forest },
});
