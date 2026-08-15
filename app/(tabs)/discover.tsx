import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Avatar,
  Button,
  Card,
  Chip,
  ScreenHeader,
  SectionTitle,
} from "../../src/components/ui";
import { openRounds, profiles, users } from "../../src/data";
import { useApp } from "../../src/context/AppContext";
import { colors, radius, spacing } from "../../src/theme";
const matches = [
  {
    user: users[2],
    profile: profiles.maya,
    score: 87,
    reasons: ["Weekend mornings", "Casual pace", "Walks Harding Park"],
  },
  {
    user: users[4],
    profile: profiles.nina,
    score: 82,
    reasons: ["Similar scores", "Likes to walk", "5 mutual connections"],
  },
  {
    user: users[3],
    profile: profiles.leo,
    score: 74,
    reasons: ["Presidio regular", "2 mutuals", "Fast pace"],
  },
];
export default function Discover() {
  const { requestedIds, requestJoin, privacy } = useApp();
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [connected, setConnected] = useState<string[]>([]);
  return (
    <ScrollView style={s.screen}>
      <ScreenHeader eyebrow="Find your foursome" title="Discover" />
      <View style={s.content}>
        {!privacy.discoverable && (
          <View style={s.privacy}>
            <Ionicons name="eye-off" size={19} color={colors.forest} />
            <Text style={s.privacyText}>
              Discovery is off for your profile. You can still browse.
            </Text>
          </View>
        )}
        <SectionTitle action="How matching works">
          Compatible golfers
        </SectionTitle>
        <Text style={s.intro}>
          Matches use shared courses, pace, score range, availability, and
          mutual golf friends.
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.matchRow}
        >
          {matches
            .filter((m) => !dismissed.includes(m.user.id))
            .map((m) => (
              <Card key={m.user.id} style={s.match}>
                <View style={s.matchTop}>
                  <Avatar user={m.user} size={52} />
                  <View style={s.scoreRing}>
                    <Text style={s.score}>{m.score}%</Text>
                    <Text style={s.matchWord}>MATCH</Text>
                  </View>
                </View>
                <Text style={s.personName}>{m.user.name}</Text>
                <Text style={s.details}>
                  Age {m.user.ageBand} · Usually shoots {m.profile.typicalScore}
                </Text>
                <Text style={s.course}>{m.profile.homeCourses[0]}</Text>
                <View style={s.reasonList}>
                  {m.reasons.map((x) => (
                    <View key={x} style={s.reason}>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={colors.success}
                      />
                      <Text style={s.reasonText}>{x}</Text>
                    </View>
                  ))}
                </View>
                <Button
                  label={
                    connected.includes(m.user.id) ? "Connected" : "Connect"
                  }
                  disabled={connected.includes(m.user.id)}
                  onPress={() => setConnected((x) => [...x, m.user.id])}
                />
                <View style={s.subActions}>
                  <Pressable
                    onPress={() =>
                      Alert.alert(
                        m.user.name,
                        `${m.user.ageBand}\n${m.profile.typicalScore} typical score\n${m.profile.style} · ${m.profile.transport}\n${m.profile.friends} mutual golf connections`,
                      )
                    }
                  >
                    <Text style={s.link}>View profile</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setDismissed((x) => [...x, m.user.id])}
                  >
                    <Text style={s.dismiss}>Dismiss</Text>
                  </Pressable>
                </View>
              </Card>
            ))}
        </ScrollView>
        <SectionTitle action="View all">Open upcoming rounds</SectionTitle>
        <Text style={s.intro}>
          Exact tee times stay hidden until your request is accepted.
        </Text>
        {openRounds.map((r) => {
          const requested = requestedIds.includes(r.id);
          return (
            <Card key={r.id} style={s.openCard}>
              <View style={s.openHead}>
                <View style={s.date}>
                  <Text style={s.dateDay}>
                    {r.day.slice(0, 3).toUpperCase()}
                  </Text>
                  <Text style={s.dateNum}>
                    {r.day === "Saturday" ? "22" : "23"}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.openTitle}>
                    {r.day} · {r.approximateTime}
                  </Text>
                  <Text style={s.openCourse}>{r.course}</Text>
                </View>
                <View style={s.spots}>
                  <Text style={s.spotsText}>
                    {r.spots} {r.spots === 1 ? "spot" : "spots"}
                  </Text>
                </View>
              </View>
              <View style={s.chips}>
                <Chip label={r.vibe} />
                <Chip label={r.scores} />
                <Chip label={r.transport} />
              </View>
              <View style={s.mutual}>
                <Ionicons name="people" size={16} color={colors.muted} />
                <Text style={s.mutualText}>
                  Visible through {r.mutuals} mutual{" "}
                  {r.mutuals === 1 ? "connection" : "connections"}
                </Text>
              </View>
              <Button
                label={requested ? "Request pending" : "Request to join"}
                disabled={requested}
                icon={requested ? "time" : "paper-plane"}
                onPress={() => {
                  requestJoin(r.id);
                  Alert.alert(
                    "Request sent",
                    "The host will see your profile. Exact tee-time details unlock only if accepted.",
                  );
                }}
              />
            </Card>
          );
        })}
        <View style={{ height: 30 }} />
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.lg },
  privacy: {
    flexDirection: "row",
    gap: 9,
    backgroundColor: colors.sand,
    padding: 12,
    borderRadius: radius.md,
    marginBottom: 18,
  },
  privacyText: { flex: 1, fontSize: 12, fontWeight: "700", color: colors.ink },
  intro: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginTop: -5,
    marginBottom: 12,
  },
  matchRow: { gap: 12, paddingBottom: 26 },
  match: { width: 260 },
  matchTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  scoreRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 5,
    borderColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  score: { fontSize: 14, fontWeight: "900", color: colors.forest },
  matchWord: { fontSize: 7, fontWeight: "900", color: colors.muted },
  personName: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 14,
  },
  details: { fontSize: 12, lineHeight: 17, color: colors.muted, marginTop: 3 },
  course: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.forest2,
    marginTop: 5,
  },
  reasonList: { gap: 5, marginVertical: 14 },
  reason: { flexDirection: "row", gap: 6, alignItems: "center" },
  reasonText: { fontSize: 12, color: colors.ink },
  subActions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 13,
  },
  link: { fontSize: 12, fontWeight: "800", color: colors.forest },
  dismiss: { fontSize: 12, fontWeight: "700", color: colors.muted },
  openCard: { marginBottom: 12 },
  openHead: { flexDirection: "row", alignItems: "center", gap: 11 },
  date: {
    width: 48,
    height: 52,
    borderRadius: 13,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: { fontSize: 9, fontWeight: "900", color: colors.lime },
  dateNum: { fontSize: 20, fontWeight: "900", color: colors.white },
  openTitle: { fontSize: 14, fontWeight: "900", color: colors.ink },
  openCourse: { fontSize: 12, color: colors.muted, marginTop: 3 },
  spots: { padding: 7, backgroundColor: colors.limeSoft, borderRadius: radius.pill },
  spotsText: { fontSize: 10, fontWeight: "900", color: colors.forest },
  chips: { flexDirection: "row", gap: 6, marginVertical: 13, flexWrap: "wrap" },
  mutual: {
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
    marginBottom: 14,
  },
  mutualText: { fontSize: 11, color: colors.muted },
});
