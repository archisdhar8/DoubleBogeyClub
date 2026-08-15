import Ionicons from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  Avatar,
  Button,
  Card,
  Chip,
  ScreenHeader,
  SectionTitle,
  SegmentedControl,
} from "../../src/components/ui";
import { courses, users } from "../../src/data";
import { useApp } from "../../src/context/AppContext";
import { colors, radius, spacing } from "../../src/theme";
import {
  FeedbackMode,
  FriendlyGameFormat,
  FriendlyMatch,
  HoleScore,
  Round,
} from "../../src/types";
import { formatRelative, relativeToPar, totalScore } from "../../src/utils";

type PlayMode = "score" | "match";

export default function Play() {
  const [playMode, setPlayMode] = useState<PlayMode>("match");
  const scrollRef = useRef<ScrollView>(null);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={s.screen}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={s.screenContent}
      >
        <ScreenHeader
          eyebrow="The first tee"
          title="Game on."
          action={
            <View style={s.livePill}>
              <View style={s.liveDot} />
              <Text style={s.liveText}>2 friends playing</Text>
            </View>
          }
        />
        <View style={s.content}>
          <SegmentedControl
            value={playMode}
            onChange={setPlayMode}
            options={[
              { value: "match", label: "Friendly match", icon: "trophy" },
              { value: "score", label: "Score a round", icon: "create" },
            ]}
          />
          {playMode === "match" ? (
            <FriendlyMatchBuilder
              onMatchStarted={() =>
                requestAnimationFrame(() =>
                  scrollRef.current?.scrollTo({ y: 0, animated: true }),
                )
              }
            />
          ) : (
            <ScoreRound />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const formats: {
  name: FriendlyGameFormat;
  icon: keyof typeof Ionicons.glyphMap;
  copy: string;
}[] = [
  { name: "Match Play", icon: "flag", copy: "Win holes, not strokes" },
  { name: "Skins", icon: "flash", copy: "Each hole has a point" },
  { name: "Nassau", icon: "layers", copy: "Front, back, and total" },
  { name: "Wolf", icon: "paw", copy: "Pick a partner each hole" },
];

function FriendlyMatchBuilder({
  onMatchStarted,
}: {
  onMatchStarted: () => void;
}) {
  const [courseId, setCourseId] = useState(courses[0].id);
  const [holes, setHoles] = useState<9 | 18>(9);
  const [format, setFormat] = useState<FriendlyGameFormat>("Skins");
  const [players, setPlayers] = useState(["me", "jamie", "maya"]);
  const [stake, setStake] = useState(5);
  const [prize, setPrize] = useState<FriendlyMatch["prize"]>("Bragging rights");
  const [match, setMatch] = useState<FriendlyMatch>();
  const course = courses.find((c) => c.id === courseId)!;
  if (match)
    return (
      <LiveMatch
        match={match}
        onChange={setMatch}
        onEnd={() => setMatch(undefined)}
      />
    );
  const togglePlayer = (id: string) =>
    setPlayers((x) =>
      x.includes(id)
        ? x.length > 2
          ? x.filter((p) => p !== id)
          : x
        : [...x, id],
    );
  const start = () => {
    const next: FriendlyMatch = {
      id: `match-${Date.now()}`,
      courseId,
      course: course.name,
      holes,
      format,
      playerIds: players,
      stakePoints: stake,
      prize,
      currentHole: 1,
      points: Object.fromEntries(players.map((id) => [id, 0])),
    };
    setMatch(next);
    onMatchStarted();
  };
  return (
    <View style={s.flow}>
      <LinearGradient colors={[colors.night, "#164A36"]} style={s.matchHero}>
        <View style={s.heroOrb} />
        <View style={s.heroLine} />
        <Text style={s.heroKicker}>FRIENDLY COMPETITION</Text>
        <Text style={s.heroTitle}>Make the round{`\n`}mean something.</Text>
        <Text style={s.heroCopy}>
          Set the game, invite the group, and keep every point in one place.
        </Text>
        <View style={s.heroStats}>
          <View>
            <Text style={s.heroStatValue}>4</Text>
            <Text style={s.heroStatLabel}>GAME TYPES</Text>
          </View>
          <View style={s.heroDivider} />
          <View>
            <Text style={s.heroStatValue}>0</Text>
            <Text style={s.heroStatLabel}>REAL MONEY</Text>
          </View>
          <View style={s.heroDivider} />
          <View>
            <Text style={s.heroStatValue}>100%</Text>
            <Text style={s.heroStatLabel}>BRAGGING</Text>
          </View>
        </View>
      </LinearGradient>

      <StepHeader
        number="01"
        title="Choose the track"
        subtitle="Where the drama unfolds"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.horizontalChips}
      >
        {courses.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setCourseId(c.id)}
            style={[s.courseChip, courseId === c.id && s.courseChipActive]}
          >
            <View
              style={[
                s.courseIcon,
                courseId === c.id && { backgroundColor: colors.lime },
              ]}
            >
              <Ionicons name="golf" size={17} color={colors.night} />
            </View>
            <View>
              <Text
                style={[
                  s.courseName,
                  courseId === c.id && { color: colors.white },
                ]}
              >
                {c.name.replace(" Golf Course", "")}
              </Text>
              <Text
                style={[
                  s.courseCity,
                  courseId === c.id && { color: "rgba(255,255,255,.58)" },
                ]}
              >
                {c.city}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={s.inlineChoice}>
        <Text style={s.inlineLabel}>ROUND LENGTH</Text>
        <View style={s.miniSegment}>
          <Pressable
            onPress={() => setHoles(9)}
            style={[s.miniOption, holes === 9 && s.miniActive]}
          >
            <Text style={[s.miniText, holes === 9 && s.miniTextActive]}>
              9 holes
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setHoles(18)}
            style={[s.miniOption, holes === 18 && s.miniActive]}
          >
            <Text style={[s.miniText, holes === 18 && s.miniTextActive]}>
              18 holes
            </Text>
          </Pressable>
        </View>
      </View>

      <StepHeader
        number="02"
        title="Pick the game"
        subtitle="Simple rules, maximum tension"
      />
      <View style={s.formatGrid}>
        {formats.map((f) => (
          <Pressable
            key={f.name}
            onPress={() => setFormat(f.name)}
            style={[s.formatCard, format === f.name && s.formatActive]}
          >
            <View
              style={[s.formatIcon, format === f.name && s.formatIconActive]}
            >
              <Ionicons
                name={f.icon}
                size={22}
                color={format === f.name ? colors.night : colors.forest}
              />
            </View>
            <Text style={s.formatName}>{f.name}</Text>
            <Text style={s.formatCopy}>{f.copy}</Text>
            {format === f.name && (
              <View style={s.check}>
                <Ionicons name="checkmark" size={13} color={colors.night} />
              </View>
            )}
          </Pressable>
        ))}
      </View>

      <StepHeader
        number="03"
        title="Build the group"
        subtitle={`${players.length} players selected`}
      />
      <View style={s.playerList}>
        {users.slice(0, 5).map((u) => {
          const active = players.includes(u.id);
          return (
            <Pressable
              key={u.id}
              onPress={() => togglePlayer(u.id)}
              style={[s.playerRow, active && s.playerActive]}
            >
              <Avatar user={u} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={s.playerName}>
                  {u.name}
                  {u.id === "me" ? "  (You)" : ""}
                </Text>
                <Text style={s.playerMeta}>
                  {u.id === "maya"
                    ? "Won last match · 2 up"
                    : u.id === "jamie"
                      ? "Owes the group 7 points"
                      : "Ready to play"}
                </Text>
              </View>
              <View style={[s.selectCircle, active && s.selectCircleActive]}>
                {active && (
                  <Ionicons name="checkmark" size={15} color={colors.night} />
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      <StepHeader
        number="04"
        title="Set friendly stakes"
        subtitle="Virtual points only — settle socially"
      />
      <Card style={s.stakesCard}>
        <View style={s.stakesTop}>
          <View>
            <Text style={s.stakesLabel}>POINTS PER PLAYER</Text>
            <Text style={s.stakesValue}>
              {stake}
              <Text style={s.pts}> pts</Text>
            </Text>
          </View>
          <View style={s.stakeStepper}>
            <Pressable
              onPress={() => setStake(Math.max(0, stake - 5))}
              style={s.stakeButton}
            >
              <Ionicons name="remove" size={19} />
            </Pressable>
            <Pressable
              onPress={() => setStake(Math.min(50, stake + 5))}
              style={[s.stakeButton, s.stakePlus]}
            >
              <Ionicons name="add" size={19} color={colors.night} />
            </Pressable>
          </View>
        </View>
        <View style={s.pot}>
          <View style={s.potIcon}>
            <Ionicons name="trophy" size={20} color={colors.lime} />
          </View>
          <View>
            <Text style={s.potLabel}>POINTS IN PLAY</Text>
            <Text style={s.potValue}>{stake * players.length} total</Text>
          </View>
          <Text style={s.potFine}>No cash or payments</Text>
        </View>
      </Card>
      <Text style={s.fieldLabel}>WINNER GETS</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.prizeRow}
      >
        {(
          [
            "Bragging rights",
            "Buy the drinks",
            "Winner picks next course",
          ] as FriendlyMatch["prize"][]
        ).map((x) => (
          <Chip
            key={x}
            label={x}
            active={prize === x}
            onPress={() => setPrize(x)}
          />
        ))}
      </ScrollView>
      <Card style={s.summary}>
        <View style={s.summaryTop}>
          <View style={s.summaryIcon}>
            <Ionicons name="flag" size={22} color={colors.lime} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.summaryKicker}>MATCH READY</Text>
            <Text style={s.summaryTitle}>
              {format} at {course.name.replace(" Golf Course", "")}
            </Text>
          </View>
          <Text style={s.summaryHoles}>{holes}H</Text>
        </View>
        <View style={s.summaryRule} />
        <View style={s.summaryDetails}>
          <Text style={s.summaryDetail}>{players.length} players</Text>
          <Text style={s.dot}>•</Text>
          <Text style={s.summaryDetail}>{stake} pts each</Text>
          <Text style={s.dot}>•</Text>
          <Text style={s.summaryDetail}>{prize}</Text>
        </View>
      </Card>
      <Button label="Start friendly match" icon="play" onPress={start} />
      <Text style={s.disclaimer}>
        Friendly competition only. Double Bogey Club does not process wagers or
        payments.
      </Text>
    </View>
  );
}

function LiveMatch({
  match,
  onChange,
  onEnd,
}: {
  match: FriendlyMatch;
  onChange: (m: FriendlyMatch) => void;
  onEnd: () => void;
}) {
  const course = courses.find((c) => c.id === match.courseId)!;
  const playerUsers = match.playerIds.map((id) =>
    users.find((u) => u.id === id)!,
  );
  const change = (id: string, d: number) =>
    onChange({
      ...match,
      points: { ...match.points, [id]: match.points[id] + d },
    });
  const next = () =>
    match.currentHole >= match.holes
      ? Alert.alert(
          "Settle this match?",
          `${match.prize} goes to the leader. Virtual points only.`,
          [
            { text: "Keep playing", style: "cancel" },
            { text: "Finish match", onPress: onEnd },
          ],
        )
      : onChange({ ...match, currentHole: match.currentHole + 1 });
  return (
    <View style={s.flow}>
      <LinearGradient colors={["#153F30", colors.night]} style={s.liveHero}>
        <View style={s.liveTop}>
          <View style={s.onAir}>
            <View style={s.liveDot} />
            <Text style={s.onAirText}>LIVE MATCH</Text>
          </View>
          <Text style={s.holeProgress}>
            {match.currentHole} / {match.holes}
          </Text>
        </View>
        <Text style={s.liveCourse}>
          {match.course.replace(" Golf Course", "")}
        </Text>
        <Text style={s.liveFormat}>
          {match.format} · {match.stakePoints} points each
        </Text>
        <View style={s.currentHole}>
          <Text style={s.currentLabel}>CURRENT HOLE</Text>
          <Text style={s.currentNumber}>{match.currentHole}</Text>
          <View>
            <Text style={s.currentPar}>
              PAR {course.holes[match.currentHole - 1].par}
            </Text>
            <Text style={s.currentYards}>
              {course.holes[match.currentHole - 1].yards} YARDS
            </Text>
          </View>
        </View>
      </LinearGradient>
      <SectionTitle>Match board</SectionTitle>
      <Card style={s.board}>
        {playerUsers
          .sort((a, b) => match.points[b.id] - match.points[a.id])
          .map((u, i) => (
            <View key={u.id} style={s.boardRow}>
              <Text style={s.position}>{i + 1}</Text>
              <Avatar user={u} size={42} />
              <View style={{ flex: 1 }}>
                <Text style={s.boardName}>{u.name}</Text>
                <Text style={s.boardStatus}>
                  {i === 0 && match.points[u.id] > 0
                    ? "Current leader"
                    : "In the hunt"}
                </Text>
              </View>
              <View style={s.pointControl}>
                <Pressable
                  onPress={() => change(u.id, -1)}
                  style={s.pointButton}
                >
                  <Ionicons name="remove" size={16} />
                </Pressable>
                <Text
                  style={[
                    s.pointValue,
                    match.points[u.id] > 0 && { color: colors.success },
                  ]}
                >
                  {match.points[u.id] > 0 ? "+" : ""}
                  {match.points[u.id]}
                </Text>
                <Pressable
                  onPress={() => change(u.id, 1)}
                  style={[s.pointButton, { backgroundColor: colors.lime }]}
                >
                  <Ionicons name="add" size={16} />
                </Pressable>
              </View>
            </View>
          ))}
      </Card>
      <Card style={s.liveStake}>
        <Ionicons name="shield-checkmark" size={21} color={colors.forest} />
        <View style={{ flex: 1 }}>
          <Text style={s.liveStakeTitle}>
            {match.stakePoints * match.playerIds.length} virtual points in play
          </Text>
          <Text style={s.liveStakeText}>
            Prize: {match.prize}. Settle outside the app.
          </Text>
        </View>
      </Card>
      <Button
        label={
          match.currentHole === match.holes
            ? "Finish & settle"
            : "Score hole & continue"
        }
        icon="arrow-forward"
        onPress={next}
      />
      <Button
        label="Leave match"
        variant="ghost"
        onPress={() =>
          Alert.alert(
            "Leave this match?",
            "Current local scores will be cleared.",
            [
              { text: "Stay", style: "cancel" },
              { text: "Leave", style: "destructive", onPress: onEnd },
            ],
          )
        }
      />
    </View>
  );
}

function ScoreRound() {
  const router = useRouter();
  const { publishRound, privacy } = useApp();
  const [courseId, setCourseId] = useState(courses[0].id);
  const [count, setCount] = useState<9 | 18>(18);
  const [tee, setTee] = useState("White");
  const [mode, setMode] = useState<FeedbackMode>(privacy.defaultMode);
  const [caption, setCaption] = useState("");
  const [imageUri, setImageUri] = useState<string>();
  const [openSpots, setOpenSpots] = useState(0);
  const [invited, setInvited] = useState<string[]>([]);
  const course = courses.find((c) => c.id === courseId)!;
  const [scoreMap, setScoreMap] = useState<Record<number, number>>(() =>
    Object.fromEntries(course.holes.map((h) => [h.number, h.par])),
  );
  const holes: HoleScore[] = useMemo(
    () =>
      course.holes.slice(0, count).map((h) => ({
        hole: h.number,
        par: h.par,
        score: scoreMap[h.number] ?? h.par,
        reactions: [],
        comments: [],
      })),
    [course, count, scoreMap],
  );
  const change = (n: number, d: number) =>
    setScoreMap((x) => ({
      ...x,
      [n]: Math.max(1, (x[n] || course.holes[n - 1].par) + d),
    }));
  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.75,
      allowsEditing: true,
    });
    if (!r.canceled) setImageUri(r.assets[0].uri);
  };
  const publish = () => {
    const r: Round = {
      id: `round-${Date.now()}`,
      user: users[0],
      courseId,
      course: course.name,
      playedAt: "Now",
      caption: caption.trim() || "A round happened. Evidence attached.",
      feedbackMode: mode,
      holes,
      reactions: [],
      comments: [],
      imageUri,
      openSpots,
      invitedFriendIds: invited,
    };
    publishRound(r);
    Alert.alert(
      mode === "Private" ? "Round saved privately" : "Round published",
      mode === "Private"
        ? "Only you can see this round."
        : "Your round is live in the clubhouse.",
      [{ text: "View feed", onPress: () => router.replace("/") }],
    );
  };
  return (
    <View style={s.flow}>
      <Card style={s.scoreIntro}>
        <View style={s.scoreIntroIcon}>
          <Ionicons name="create" size={21} color={colors.lime} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.scoreIntroTitle}>Fast score mode</Text>
          <Text style={s.scoreIntroCopy}>
            Tap through each hole, then tell the story.
          </Text>
        </View>
        <Text style={s.scoreIntroTotal}>
          {totalScore(holes)}{" "}
          <Text style={s.scoreIntroRel}>
            {formatRelative(relativeToPar(holes))}
          </Text>
        </Text>
      </Card>
      <SectionTitle>Course & setup</SectionTitle>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.horizontalChips}
      >
        {courses.map((c) => (
          <Chip
            key={c.id}
            label={c.name.replace(" Golf Course", "")}
            active={courseId === c.id}
            onPress={() => {
              setCourseId(c.id);
              setScoreMap(
                Object.fromEntries(c.holes.map((h) => [h.number, h.par])),
              );
            }}
          />
        ))}
      </ScrollView>
      <View style={s.setupRow}>
        <View>
          <Text style={s.fieldLabel}>HOLES</Text>
          <View style={s.chipRow}>
            <Chip label="9" active={count === 9} onPress={() => setCount(9)} />
            <Chip
              label="18"
              active={count === 18}
              onPress={() => setCount(18)}
            />
          </View>
        </View>
        <View>
          <Text style={s.fieldLabel}>TEE</Text>
          <View style={s.chipRow}>
            {["Forward", "White", "Blue"].map((x) => (
              <Chip
                key={x}
                label={x}
                active={tee === x}
                onPress={() => setTee(x)}
              />
            ))}
          </View>
        </View>
      </View>
      <SectionTitle>Scorecard</SectionTitle>
      <View style={s.scoreGrid}>
        {holes.map((h) => (
          <View key={h.hole} style={s.holeRow}>
            <View style={s.holeBadge}>
              <Text style={s.holeBadgeText}>{h.hole}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.holeTitle}>Hole {h.hole}</Text>
              <Text style={s.holeMeta}>
                Par {h.par} · {course.holes[h.hole - 1].yards}y
              </Text>
            </View>
            <View style={s.scoreCounter}>
              <Pressable
                onPress={() => change(h.hole, -1)}
                style={s.scoreButton}
              >
                <Ionicons name="remove" size={17} />
              </Pressable>
              <Text
                style={[
                  s.holeScore,
                  h.score - h.par >= 2 && { color: colors.danger },
                ]}
              >
                {h.score}
              </Text>
              <Pressable
                onPress={() => change(h.hole, 1)}
                style={[s.scoreButton, s.scorePlus]}
              >
                <Ionicons name="add" size={17} />
              </Pressable>
            </View>
          </View>
        ))}
      </View>
      <SectionTitle>Tell the story</SectionTitle>
      <TextInput
        value={caption}
        onChangeText={setCaption}
        placeholder="How did it really go?"
        placeholderTextColor="#88948D"
        multiline
        style={s.input}
      />
      <Pressable onPress={pick} style={s.photo}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={s.preview} />
        ) : (
          <>
            <View style={s.photoIcon}>
              <Ionicons name="camera" size={22} color={colors.forest} />
            </View>
            <View>
              <Text style={s.photoTitle}>Add a round photo</Text>
              <Text style={s.photoNote}>
                Scorecard scanning is coming later
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.muted}
              style={{ marginLeft: "auto" }}
            />
          </>
        )}
      </Pressable>
      <SectionTitle>Feedback</SectionTitle>
      <View style={s.feedbackGrid}>
        {(
          [
            "Serious Feedback",
            "Friendly Banter",
            "Roast Me",
            "Private",
          ] as FeedbackMode[]
        ).map((m) => (
          <Pressable
            key={m}
            onPress={() => setMode(m)}
            style={[s.feedback, mode === m && s.feedbackActive]}
          >
            <Text style={s.feedbackEmoji}>
              {m === "Serious Feedback"
                ? "🎯"
                : m === "Friendly Banter"
                  ? "😄"
                  : m === "Roast Me"
                    ? "🌶️"
                    : "🔒"}
            </Text>
            <Text style={s.feedbackTitle}>{m}</Text>
            <View style={[s.radio, mode === m && s.radioActive]} />
          </Pressable>
        ))}
      </View>
      <SectionTitle>Invite the group</SectionTitle>
      <View style={s.avatarRow}>
        {users.slice(1).map((u) => (
          <Pressable
            key={u.id}
            onPress={() =>
              setInvited((x) =>
                x.includes(u.id) ? x.filter((i) => i !== u.id) : [...x, u.id],
              )
            }
            style={[s.inviteAvatar, invited.includes(u.id) && s.inviteActive]}
          >
            <Avatar user={u} size={45} />
            <Text style={s.inviteName}>{u.name.split(" ")[0]}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.openSpots}>
        <View>
          <Text style={s.openTitle}>Open spots</Text>
          <Text style={s.openCopy}>Let compatible golfers request to join</Text>
        </View>
        <View style={s.scoreCounter}>
          <Pressable
            onPress={() => setOpenSpots(Math.max(0, openSpots - 1))}
            style={s.scoreButton}
          >
            <Ionicons name="remove" size={17} />
          </Pressable>
          <Text style={s.holeScore}>{openSpots}</Text>
          <Pressable
            onPress={() => setOpenSpots(Math.min(3, openSpots + 1))}
            style={[s.scoreButton, s.scorePlus]}
          >
            <Ionicons name="add" size={17} />
          </Pressable>
        </View>
      </View>
      <Button
        label={mode === "Private" ? "Save private round" : "Publish round"}
        icon="checkmark-circle"
        onPress={publish}
      />
    </View>
  );
}

function StepHeader({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={s.stepHeader}>
      <Text style={s.stepNumber}>{number}</Text>
      <View>
        <Text style={s.stepTitle}>{title}</Text>
        <Text style={s.stepSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  screenContent: { paddingBottom: 36 },
  content: { paddingHorizontal: spacing.lg },
  flow: { gap: 16, paddingTop: 18 },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.card,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.lime,
  },
  liveText: { fontSize: 9, fontWeight: "900", color: colors.forest },
  matchHero: {
    borderRadius: radius.xl,
    padding: 22,
    minHeight: 250,
    overflow: "hidden",
  },
  heroOrb: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(200,240,75,.10)",
    right: -70,
    top: -60,
  },
  heroLine: {
    position: "absolute",
    width: 90,
    height: 280,
    borderRadius: 60,
    backgroundColor: "rgba(200,240,75,.08)",
    right: 30,
    bottom: -130,
    transform: [{ rotate: "30deg" }],
  },
  heroKicker: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.5,
    color: colors.lime,
  },
  heroTitle: {
    fontSize: 32,
    lineHeight: 35,
    fontWeight: "900",
    letterSpacing: -1.2,
    color: colors.white,
    marginTop: 11,
  },
  heroCopy: {
    fontSize: 13,
    lineHeight: 19,
    color: "rgba(255,255,255,.64)",
    width: "77%",
    marginTop: 10,
  },
  heroStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,.12)",
  },
  heroStatValue: { fontSize: 15, fontWeight: "900", color: colors.white },
  heroStatLabel: {
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 0.8,
    color: "rgba(255,255,255,.48)",
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 28,
    backgroundColor: "rgba(255,255,255,.12)",
    marginHorizontal: 18,
  },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginTop: 12,
  },
  stepNumber: {
    fontSize: 10,
    fontWeight: "900",
    color: colors.forest,
    backgroundColor: colors.lime,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  stepTitle: {
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: -0.4,
    color: colors.ink,
  },
  stepSubtitle: { fontSize: 11, color: colors.muted, marginTop: 1 },
  horizontalChips: { gap: 9, paddingRight: 16 },
  courseChip: {
    minWidth: 210,
    padding: 11,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  courseChipActive: {
    backgroundColor: colors.night,
    borderColor: colors.night,
  },
  courseIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  courseName: { fontSize: 12, fontWeight: "900", color: colors.ink },
  courseCity: { fontSize: 9, color: colors.muted, marginTop: 3 },
  inlineChoice: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  inlineLabel: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
  },
  miniSegment: {
    flexDirection: "row",
    gap: 4,
    backgroundColor: colors.canvas,
    padding: 3,
    borderRadius: 12,
  },
  miniOption: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 9 },
  miniActive: { backgroundColor: colors.night },
  miniText: { fontSize: 11, fontWeight: "800", color: colors.muted },
  miniTextActive: { color: colors.white },
  formatGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  formatCard: {
    width: "48.7%",
    minHeight: 135,
    padding: 14,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
  },
  formatActive: {
    borderColor: colors.forest,
    borderWidth: 2,
    backgroundColor: colors.surfaceMuted,
  },
  formatIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  formatIconActive: { backgroundColor: colors.lime },
  formatName: {
    fontSize: 14,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 12,
  },
  formatCopy: { fontSize: 10, color: colors.muted, marginTop: 3 },
  check: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  playerList: { gap: 8 },
  playerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  playerActive: { borderColor: colors.lime, backgroundColor: colors.limeSoft },
  playerName: { fontSize: 13, fontWeight: "900", color: colors.ink },
  playerMeta: { fontSize: 10, color: colors.muted, marginTop: 3 },
  selectCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  selectCircleActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  stakesCard: { padding: 0, overflow: "hidden" },
  stakesTop: {
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stakesLabel: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
  },
  stakesValue: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -1,
    color: colors.ink,
    marginTop: 3,
  },
  pts: { fontSize: 13, color: colors.muted },
  stakeStepper: { flexDirection: "row", gap: 8 },
  stakeButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  stakePlus: { backgroundColor: colors.lime },
  pot: {
    backgroundColor: colors.night,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  potIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  potLabel: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    color: "rgba(255,255,255,.48)",
  },
  potValue: {
    fontSize: 15,
    fontWeight: "900",
    color: colors.white,
    marginTop: 2,
  },
  potFine: { fontSize: 9, color: "rgba(255,255,255,.48)", marginLeft: "auto" },
  fieldLabel: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.muted,
    marginTop: 4,
  },
  prizeRow: { gap: 7, paddingRight: 16 },
  summary: { backgroundColor: colors.cardRaised },
  summaryTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  summaryIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.night,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryKicker: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.forest2,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 3,
  },
  summaryHoles: { fontSize: 20, fontWeight: "900", color: colors.forest },
  summaryRule: {
    height: 1,
    backgroundColor: "rgba(13,25,20,.09)",
    marginVertical: 12,
  },
  summaryDetails: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  summaryDetail: { fontSize: 10, fontWeight: "800", color: colors.muted },
  dot: { color: colors.forest },
  disclaimer: {
    fontSize: 9,
    lineHeight: 14,
    color: colors.muted,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  liveHero: { borderRadius: radius.xl, padding: 18, overflow: "hidden" },
  liveTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  onAir: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,.10)",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  onAirText: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.lime,
  },
  holeProgress: {
    fontSize: 11,
    fontWeight: "900",
    color: "rgba(255,255,255,.55)",
  },
  liveCourse: {
    fontSize: 27,
    fontWeight: "900",
    letterSpacing: -0.8,
    color: colors.white,
    marginTop: 23,
  },
  liveFormat: { fontSize: 11, color: "rgba(255,255,255,.55)", marginTop: 4 },
  currentHole: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 22,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,.12)",
  },
  currentLabel: {
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 1,
    color: colors.lime,
  },
  currentNumber: { fontSize: 44, fontWeight: "900", color: colors.white },
  currentPar: { fontSize: 10, fontWeight: "900", color: colors.white },
  currentYards: { fontSize: 8, color: "rgba(255,255,255,.5)", marginTop: 3 },
  board: { paddingVertical: 4 },
  boardRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  position: { fontSize: 11, fontWeight: "900", color: colors.muted, width: 13 },
  boardName: { fontSize: 13, fontWeight: "900", color: colors.ink },
  boardStatus: { fontSize: 9, color: colors.muted, marginTop: 3 },
  pointControl: { flexDirection: "row", alignItems: "center", gap: 8 },
  pointButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  pointValue: {
    fontSize: 17,
    fontWeight: "900",
    minWidth: 28,
    textAlign: "center",
  },
  liveStake: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: colors.limeSoft,
  },
  liveStakeTitle: { fontSize: 12, fontWeight: "900", color: colors.ink },
  liveStakeText: { fontSize: 10, color: colors.muted, marginTop: 3 },
  scoreIntro: {
    backgroundColor: colors.night,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  scoreIntroIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreIntroTitle: { fontSize: 14, fontWeight: "900", color: colors.white },
  scoreIntroCopy: {
    fontSize: 10,
    color: "rgba(255,255,255,.55)",
    marginTop: 3,
  },
  scoreIntroTotal: { fontSize: 24, fontWeight: "900", color: colors.white },
  scoreIntroRel: { fontSize: 12, color: colors.lime },
  setupRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  chipRow: { flexDirection: "row", gap: 7, marginTop: 7 },
  scoreGrid: { gap: 7 },
  holeRow: {
    minHeight: 64,
    padding: 10,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  holeBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.night,
    alignItems: "center",
    justifyContent: "center",
  },
  holeBadgeText: { fontSize: 12, fontWeight: "900", color: colors.lime },
  holeTitle: { fontSize: 12, fontWeight: "900", color: colors.ink },
  holeMeta: { fontSize: 9, color: colors.muted, marginTop: 3 },
  scoreCounter: { flexDirection: "row", alignItems: "center", gap: 10 },
  scoreButton: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: colors.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  scorePlus: { backgroundColor: colors.lime },
  holeScore: {
    fontSize: 19,
    fontWeight: "900",
    minWidth: 23,
    textAlign: "center",
  },
  input: {
    minHeight: 98,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 15,
    fontSize: 14,
    textAlignVertical: "top",
  },
  photo: {
    minHeight: 72,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    overflow: "hidden",
  },
  photoIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.limeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  photoTitle: { fontSize: 13, fontWeight: "900", color: colors.ink },
  photoNote: { fontSize: 9, color: colors.muted, marginTop: 3 },
  preview: { width: "100%", height: 150, borderRadius: radius.md },
  feedbackGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  feedback: {
    width: "48.8%",
    minHeight: 83,
    padding: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  feedbackActive: {
    borderWidth: 2,
    borderColor: colors.forest,
    backgroundColor: colors.limeSoft,
  },
  feedbackEmoji: { fontSize: 20 },
  feedbackTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 7,
  },
  radio: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.line,
  },
  radioActive: {
    backgroundColor: colors.forest,
    borderWidth: 4,
    borderColor: colors.lime,
  },
  avatarRow: { flexDirection: "row", gap: 10 },
  inviteAvatar: {
    alignItems: "center",
    padding: 7,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inviteActive: { backgroundColor: colors.limeSoft, borderColor: colors.lime },
  inviteName: {
    fontSize: 9,
    fontWeight: "800",
    color: colors.muted,
    marginTop: 4,
  },
  openSpots: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.card,
    padding: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  openTitle: { fontSize: 13, fontWeight: "900", color: colors.ink },
  openCopy: { fontSize: 9, color: colors.muted, marginTop: 3 },
});
