import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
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
import { clubs, profiles, users } from "../../src/data";
import { useApp } from "../../src/context/AppContext";
import { colors, radius, spacing } from "../../src/theme";
import { FeedbackMode } from "../../src/types";
export default function Profile() {
  const { privacy, setPrivacy, rounds } = useApp();
  const p = profiles.me;
  const modes: FeedbackMode[] = [
    "Serious Feedback",
    "Friendly Banter",
    "Roast Me",
    "Private",
  ];
  const toggle = (key: keyof typeof privacy, value: boolean) => {
    const sensitive =
      key === "discoverable" || key === "recentActivity" || key === "invites";
    if (sensitive)
      Alert.alert(
        "Update privacy setting?",
        `This will turn ${value ? "on" : "off"} ${key === "recentActivity" ? "“Played here recently” sharing" : key === "discoverable" ? "stranger discovery" : "open-round invitations"}.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Confirm",
            onPress: () => setPrivacy((x) => ({ ...x, [key]: value })),
          },
        ],
      );
    else setPrivacy((x) => ({ ...x, [key]: value }));
  };
  return (
    <ScrollView style={s.screen}>
      <ScreenHeader
        eyebrow="Your golf life"
        title="Profile"
        action={
          <Ionicons name="settings-outline" size={25} color={colors.ink} />
        }
      />
      <View style={s.content}>
        <View style={s.identity}>
          <Avatar user={users[0]} size={80} />
          <Text style={s.name}>{users[0].name}</Text>
          <Text style={s.handle}>@archis · Age {users[0].ageBand}</Text>
          <View style={s.reliable}>
            <Ionicons
              name="shield-checkmark"
              size={15}
              color={colors.success}
            />
            <Text style={s.reliableText}>Reliable Playing Partner</Text>
          </View>
        </View>
        <View style={s.stats}>
          <View style={s.stat}>
            <Text style={s.statNum}>
              {rounds.filter((r) => r.user.id === "me").length + 12}
            </Text>
            <Text style={s.statLabel}>ROUNDS</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statNum}>{p.handicap}</Text>
            <Text style={s.statLabel}>HANDICAP</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statNum}>{p.friends}</Text>
            <Text style={s.statLabel}>FRIENDS</Text>
          </View>
        </View>
        <SectionTitle>Golf profile</SectionTitle>
        <Card style={s.profileCard}>
          <ProfileRow
            icon="golf"
            label="Usually shoots"
            value={p.typicalScore}
          />
          <ProfileRow
            icon="location"
            label="Home courses"
            value="Presidio · Lincoln Park"
          />
          <ProfileRow
            icon="walk"
            label="Playing style"
            value={`${p.style} · ${p.transport}`}
          />
          <ProfileRow icon="time" label="Usually free" value={p.availability} />
        </Card>
        <SectionTitle>Recent score trend</SectionTitle>
        <Card style={s.chart}>
          <View style={s.bars}>
            {[98, 94, 101, 92, 89].map((n, i) => (
              <View key={i} style={s.barWrap}>
                <Text style={s.barValue}>{n}</Text>
                <View
                  style={[
                    s.bar,
                    {
                      height: (105 - n) * 4 + 24,
                      backgroundColor: i === 4 ? colors.lime : "#7E9B8D",
                    },
                  ]}
                />
                <Text style={s.barLabel}>R{i + 1}</Text>
              </View>
            ))}
          </View>
          <Text style={s.trend}>↓ 9 strokes across your last 5 rounds</Text>
        </Card>
        <SectionTitle>Funny awards</SectionTitle>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 9, marginBottom: 24 }}
        >
          {[
            ["🌲", "Lumberjack"],
            ["🍳", "Breakfast Ball"],
            ["🛟", "Back-Nine Survivor"],
          ].map((x) => (
            <Card key={x[1]} style={s.award}>
              <Text style={{ fontSize: 27 }}>{x[0]}</Text>
              <Text style={s.awardName}>{x[1]}</Text>
            </Card>
          ))}
        </ScrollView>
        <SectionTitle>Clubs</SectionTitle>
        <View style={s.clubRow}>
          {clubs.map((c) => (
            <View key={c.id} style={[s.clubDot, { backgroundColor: c.color }]}>
              <Text>{c.emoji}</Text>
            </View>
          ))}
          <Text style={s.clubText}>
            {clubs.length} clubs · {clubs.reduce((n, c) => n + c.members, 0)}{" "}
            combined members
          </Text>
        </View>
        <SectionTitle>Privacy & discovery</SectionTitle>
        <Card style={s.settings}>
          <Setting
            label="Public profile"
            help="Friends can see your golf profile"
            value={privacy.visibility}
            onChange={(v) => toggle("visibility", v)}
          />
          <Setting
            label="Discoverable by golfers"
            help="Appear in compatible golfer suggestions"
            value={privacy.discoverable}
            onChange={(v) => toggle("discoverable", v)}
          />
          <Setting
            label="Show recent course activity"
            help="Opt in to “Played here recently”"
            value={privacy.recentActivity}
            onChange={(v) => toggle("recentActivity", v)}
          />
          <Setting
            label="Allow open-round invites"
            help="Strangers can invite you to a round"
            value={privacy.invites}
            onChange={(v) => toggle("invites", v)}
          />
          <Setting
            label="Hide exact age"
            help="Only your age band is public"
            value={privacy.hideAge}
            onChange={(v) => toggle("hideAge", v)}
            last
          />
        </Card>
        <SectionTitle>Default feedback mode</SectionTitle>
        <View style={s.modeWrap}>
          {modes.map((m) => (
            <Chip
              key={m}
              label={m}
              active={privacy.defaultMode === m}
              onPress={() => setPrivacy((x) => ({ ...x, defaultMode: m }))}
            />
          ))}
        </View>
        <Card style={s.safety}>
          <Ionicons name="heart" size={22} color={colors.forest} />
          <View style={{ flex: 1 }}>
            <Text style={s.safetyTitle}>Kindness is the clubhouse rule.</Text>
            <Text style={s.safetyBody}>
              Roasting is always opt-in. Report, hide, and block controls are
              available throughout the app.
            </Text>
          </View>
        </Card>
        <Button
          label="Block a mock profile"
          variant="ghost"
          icon="ban"
          onPress={() =>
            Alert.alert(
              "Block Jamie Chen?",
              "Jamie will no longer see or contact you. You can undo this in settings.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Block",
                  style: "destructive",
                  onPress: () => Alert.alert("Jamie is blocked"),
                },
              ],
            )
          }
        />
        <View style={{ height: 30 }} />
      </View>
    </ScrollView>
  );
}
function ProfileRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={s.profileRow}>
      <Ionicons name={icon} size={18} color={colors.forest} />
      <Text style={s.profileLabel}>{label}</Text>
      <Text style={s.profileValue}>{value}</Text>
    </View>
  );
}
function Setting({
  label,
  help,
  value,
  onChange,
  last,
}: {
  label: string;
  help: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.setting, !last && s.settingLine]}>
      <View style={{ flex: 1 }}>
        <Text style={s.settingLabel}>{label}</Text>
        <Text style={s.settingHelp}>{help}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: "#D6D8D4", true: colors.forest2 }}
        thumbColor={colors.white}
      />
    </View>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  content: { paddingHorizontal: spacing.lg },
  identity: { alignItems: "center" },
  name: { fontSize: 25, fontWeight: "900", color: colors.ink, marginTop: 12 },
  handle: { fontSize: 13, color: colors.muted, marginTop: 3 },
  reliable: {
    flexDirection: "row",
    gap: 5,
    alignItems: "center",
    backgroundColor: colors.limeSoft,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: radius.pill,
    marginTop: 10,
  },
  reliableText: { fontSize: 11, fontWeight: "900", color: colors.forest },
  stats: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    marginVertical: 24,
    paddingVertical: 14,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  statNum: { fontSize: 20, fontWeight: "900", color: colors.ink },
  statLabel: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
    marginTop: 4,
  },
  profileCard: { marginBottom: 24 },
  profileRow: {
    minHeight: 47,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  profileLabel: { fontSize: 12, color: colors.muted },
  profileValue: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.ink,
    marginLeft: "auto",
    maxWidth: "53%",
    textAlign: "right",
  },
  chart: { marginBottom: 24 },
  bars: {
    height: 125,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
  },
  barWrap: { alignItems: "center" },
  barValue: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.muted,
    marginBottom: 4,
  },
  bar: { width: 25, borderRadius: 7 },
  barLabel: { fontSize: 9, color: colors.muted, marginTop: 5 },
  trend: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.success,
    textAlign: "center",
    marginTop: 10,
  },
  award: { width: 128, alignItems: "center" },
  awardName: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.ink,
    textAlign: "center",
    marginTop: 6,
  },
  clubRow: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  clubDot: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -6,
    borderWidth: 2,
    borderColor: colors.canvas,
  },
  clubText: { fontSize: 11, color: colors.muted, marginLeft: 14 },
  settings: { marginBottom: 24 },
  setting: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  settingLine: { borderBottomWidth: 1, borderBottomColor: colors.line },
  settingLabel: { fontSize: 13, fontWeight: "900", color: colors.ink },
  settingHelp: { fontSize: 10, color: colors.muted, marginTop: 3 },
  modeWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 24,
  },
  safety: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: colors.sand,
    marginBottom: 10,
  },
  safetyTitle: { fontSize: 13, fontWeight: "900", color: colors.ink },
  safetyBody: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 3,
  },
});
