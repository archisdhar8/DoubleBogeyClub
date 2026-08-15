import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  Avatar,
  Button,
  Card,
  ScreenHeader,
  SectionTitle,
} from "../../src/components/ui";
import { clubs, users } from "../../src/data";
import { colors, radius, spacing } from "../../src/theme";
export default function Clubs() {
  const router = useRouter();
  return (
    <ScrollView style={s.screen}>
      <ScreenHeader
        eyebrow="Your people"
        title="Clubs"
        action={
          <Pressable style={s.add}>
            <Ionicons name="add" size={24} color={colors.forest} />
          </Pressable>
        }
      />
      <View style={s.content}>
        <Card style={s.hero}>
          <View style={s.heroIcon}>
            <Ionicons name="chatbubbles" size={25} color={colors.lime} />
          </View>
          <Text style={s.heroTitle}>Golf is a team sport now.</Text>
          <Text style={s.heroBody}>
            Private spaces for round stories, inside jokes, and finding the next
            tee time.
          </Text>
        </Card>
        <SectionTitle action="See invitations">Your clubs</SectionTitle>
        {clubs.map((c, i) => (
          <Pressable key={c.id} onPress={() => router.push(`/club/${c.id}`)}>
            <Card style={s.club}>
              <View style={[s.clubArt, { backgroundColor: c.color }]}>
                <Text style={s.emoji}>{c.emoji}</Text>
                <Text style={s.memberCount}>{c.members} MEMBERS</Text>
              </View>
              <View style={s.clubInfo}>
                <Text style={s.clubName}>{c.name}</Text>
                <Text style={s.desc}>{c.description}</Text>
                <View style={s.faces}>
                  {users.slice(i, i + 3).map((u) => (
                    <View key={u.id} style={{ marginRight: -8 }}>
                      <Avatar user={u} size={27} />
                    </View>
                  ))}
                  <Text style={s.active}>Active today</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={19}
                    color={colors.muted}
                    style={{ marginLeft: "auto" }}
                  />
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
        <SectionTitle>Explore communities</SectionTitle>
        <View style={s.categories}>
          {[
            "🎓 Alumni golfers",
            "💼 Work leagues",
            "🌱 Beginner groups",
            "🏌️‍♀️ Women’s golf",
            "☀️ Weekend regulars",
            "📍 Local courses",
          ].map((x) => (
            <View key={x} style={s.category}>
              <Text style={s.categoryText}>{x}</Text>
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
  content: { paddingHorizontal: spacing.lg },
  add: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: { backgroundColor: colors.forest, marginBottom: 24 },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: colors.white,
    marginTop: 14,
  },
  heroBody: { fontSize: 13, lineHeight: 19, color: "#CCD9D3", marginTop: 6 },
  club: { padding: 0, overflow: "hidden", marginBottom: 13 },
  clubArt: {
    height: 92,
    padding: 14,
    justifyContent: "space-between",
    flexDirection: "row",
  },
  emoji: { fontSize: 31 },
  memberCount: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.white,
    alignSelf: "flex-end",
  },
  clubInfo: { padding: 14 },
  clubName: { fontSize: 17, fontWeight: "900", color: colors.ink },
  desc: { fontSize: 12, color: colors.muted, marginTop: 4 },
  faces: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  active: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.success,
    marginLeft: 14,
  },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  category: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  categoryText: { fontSize: 12, fontWeight: "800", color: colors.ink },
});
