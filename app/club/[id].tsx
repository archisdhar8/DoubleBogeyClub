import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Avatar, Button, Card, SectionTitle } from "../../src/components/ui";
import { clubs, users } from "../../src/data";
import { colors, radius, spacing } from "../../src/theme";
export default function ClubDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const c = clubs.find((x) => x.id === id) || clubs[0];
  return (
    <ScrollView style={s.screen}>
      <View style={[s.hero, { backgroundColor: c.color }]}>
        <View style={s.nav}>
          <Pressable onPress={() => router.back()} style={s.navBtn}>
            <Ionicons name="chevron-back" size={23} color={colors.white} />
          </Pressable>
          <Pressable style={s.navBtn}>
            <Ionicons
              name="ellipsis-horizontal"
              size={23}
              color={colors.white}
            />
          </Pressable>
        </View>
        <Text style={s.emoji}>{c.emoji}</Text>
        <Text style={s.title}>{c.name}</Text>
        <Text style={s.desc}>{c.description}</Text>
        <Text style={s.members}>{c.members} members · Private club</Text>
      </View>
      <View style={s.content}>
        <Card style={s.joke}>
          <Text style={s.kicker}>🏆 THIS WEEK INSIDE THE CLUB</Text>
          <Text style={s.jokeText}>{c.insideJoke}</Text>
        </Card>
        <SectionTitle>Leaderboard</SectionTitle>
        <Card style={s.list}>
          {users.slice(0, 4).map((u, i) => (
            <View key={u.id} style={s.rank}>
              <Text style={s.rankNo}>{i + 1}</Text>
              <Avatar user={u} size={34} />
              <Text style={s.rankName}>{u.name}</Text>
              <Text style={s.rankScore}>{[88, 91, 94, 97][i]}</Text>
            </View>
          ))}
        </Card>
        <SectionTitle>Upcoming rounds</SectionTitle>
        <Card style={s.upcoming}>
          <View style={s.cal}>
            <Text style={s.calDay}>SAT</Text>
            <Text style={s.calNum}>22</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.upTitle}>Presidio · Late morning</Text>
            <Text style={s.upMeta}>2 spots open · Walking · Casual</Text>
          </View>
          <Button label="View" variant="secondary" onPress={() => {}} />
        </Card>
        <SectionTitle>Chat preview</SectionTitle>
        <Card>
          <View style={s.message}>
            <Avatar user={users[1]} size={34} />
            <View style={s.bubble}>
              <Text style={s.chatName}>Jamie</Text>
              <Text style={s.chatText}>
                Who’s emotionally prepared for Saturday?
              </Text>
            </View>
          </View>
          <View style={s.message}>
            <Avatar user={users[2]} size={34} />
            <View style={s.bubble}>
              <Text style={s.chatName}>Maya</Text>
              <Text style={s.chatText}>My clubs are. I am not.</Text>
            </View>
          </View>
          <Button
            label="Open club chat"
            variant="secondary"
            icon="chatbubble"
            onPress={() => {}}
          />
        </Card>
        <SectionTitle>Members</SectionTitle>
        <View style={s.memberGrid}>
          {users.map((u) => (
            <View key={u.id} style={s.member}>
              <Avatar user={u} />
              <Text style={s.memberName}>{u.name.split(" ")[0]}</Text>
            </View>
          ))}
        </View>
        <View style={{ height: 30 }} />
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  hero: { padding: spacing.lg, paddingTop: 54, paddingBottom: 28 },
  nav: { flexDirection: "row", justifyContent: "space-between" },
  navBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255,255,255,.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 44, marginTop: 18 },
  title: {
    fontSize: 31,
    fontWeight: "900",
    color: colors.white,
    letterSpacing: -1,
    marginTop: 10,
  },
  desc: { fontSize: 14, lineHeight: 20, color: "#E3E9E6", marginTop: 6 },
  members: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
    color: colors.lime,
    marginTop: 12,
  },
  content: { padding: spacing.lg },
  joke: { backgroundColor: colors.limeSoft, marginBottom: 24 },
  kicker: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.forest2,
  },
  jokeText: {
    fontSize: 16,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 8,
  },
  list: { marginBottom: 24 },
  rank: {
    height: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rankNo: { fontSize: 12, fontWeight: "900", color: colors.muted, width: 16 },
  rankName: { flex: 1, fontSize: 13, fontWeight: "800", color: colors.ink },
  rankScore: { fontSize: 17, fontWeight: "900", color: colors.forest },
  upcoming: {
    flexDirection: "row",
    gap: 11,
    alignItems: "center",
    marginBottom: 24,
  },
  cal: {
    width: 46,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
  },
  calDay: { fontSize: 8, fontWeight: "900", color: colors.lime },
  calNum: { fontSize: 18, fontWeight: "900", color: colors.white },
  upTitle: { fontSize: 13, fontWeight: "900", color: colors.ink },
  upMeta: { fontSize: 10, color: colors.muted, marginTop: 4 },
  message: { flexDirection: "row", gap: 9, marginBottom: 10 },
  bubble: {
    backgroundColor: colors.canvas,
    borderRadius: radius.md,
    padding: 10,
    flex: 1,
  },
  chatName: { fontSize: 10, fontWeight: "900" },
  chatText: { fontSize: 12, color: colors.ink, marginTop: 2 },
  memberGrid: { flexDirection: "row", gap: 16 },
  member: { alignItems: "center" },
  memberName: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 5,
    color: colors.muted,
  },
});
