import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomSheet, Button, Card, Chip, Pill, Stat, StatusBanner } from "../../src/components/ui";
import { distanceYards, yardagesToGreen } from "../../src/features/golf/geo";
import GolfMap from "../../src/features/golf/components/golf-map";
import { useGolf } from "../../src/features/golf/golf-context";
import { golfMapAdapter } from "../../src/features/golf/map-adapter";
import { Coordinate, Lie, ShotOutcome } from "../../src/features/golf/types";
import { colors, radius, shadows, spacing, typography } from "../../src/theme";

const clubs = ["Driver", "3 Wood", "5 Wood", "4 Iron", "5 Iron", "6 Iron", "7 Iron", "8 Iron", "9 Iron", "PW", "SW", "Putter"];
const lies: Lie[] = ["tee", "fairway", "rough", "sand", "recovery", "green"];
const outcomes: ShotOutcome[] = ["good", "miss-left", "miss-right", "short", "long", "penalty"];

function NumberStepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange(value: number): void }) {
  return (
    <View style={s.numberStepper}>
      <Pressable onPress={() => onChange(Math.max(min, value - 1))} style={s.numberButton}><Ionicons name="remove" size={22} color={colors.ink} /></Pressable>
      <Text style={s.numberValue}>{value}</Text>
      <Pressable onPress={() => onChange(Math.min(max, value + 1))} style={s.numberButton}><Ionicons name="add" size={22} color={colors.ink} /></Pressable>
    </View>
  );
}

export default function ActiveRound() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    session,
    location,
    locationStatus,
    startLocation,
    goToHole,
    updateScore,
    updateParticipantScore,
    addManualShot,
    confirmCandidate,
    dismissCandidate,
    undoLastShot,
    finishRound,
  } = useGolf();
  const [target, setTarget] = useState<Coordinate | null>(null);
  const [sheet, setSheet] = useState<"score" | "shot" | "info" | null>(null);
  const [club, setClub] = useState("7 Iron");
  const [lie, setLie] = useState<Lie>("fairway");
  const [outcome, setOutcome] = useState<ShotOutcome>("good");

  useEffect(() => { startLocation().catch(() => undefined); }, [startLocation]);

  const hole = session?.course.holeData.find((item) => item.number === session.currentHole);
  const score = session?.scores.find((item) => item.hole === session.currentHole);
  const demoMode = session?.course.id === "dbc-demo-course";
  const golfer = demoMode ? hole?.tee ?? null : location ?? hole?.tee ?? null;
  const viewport = hole ? golfMapAdapter.fitHole(hole, golfer) : null;
  const yardages = hole ? yardagesToGreen(golfer, hole) : { front: null, center: null, back: null };
  const targetYards = distanceYards(golfer, target);
  const holeShots = useMemo(() => session?.shots.filter((shot) => shot.hole === session.currentHole) ?? [], [session?.shots, session?.currentHole]);

  if (!session || !hole || !score || !viewport) {
    return (
      <View style={s.missing}>
        <Ionicons name="golf-outline" size={40} color={colors.lime} />
        <Text style={s.missingTitle}>No active round</Text>
        <Button label="Find a course" onPress={() => router.replace("/golf/course-search")} />
      </View>
    );
  }

  function finish() {
    Alert.alert("Finish this round?", "You can review the scorecard before sharing it.", [
      { text: "Keep playing", style: "cancel" },
      { text: "Finish round", onPress: () => { finishRound(); router.replace("/golf/summary"); } },
    ]);
  }

  function recordShot(source: "manual" | "candidate") {
    const details = { club, lie, outcome };
    if (source === "candidate") confirmCandidate(details);
    else {
      const endpoint = target
        ? { ...target, accuracy: null, altitude: null, speed: null, heading: null, timestamp: Date.now() }
        : location;
      addManualShot(details, endpoint);
    }
    setSheet(null);
  }

  const gpsMessage = demoMode
    ? "Demo position is pinned to the current tee. Device GPS still drives shot-suggestion testing."
    : locationStatus === "permissionDenied"
      ? "Location permission is denied. Enable it in Settings to calculate live yardages."
      : locationStatus === "poorAccuracy"
        ? `GPS accuracy is ${Math.round(location?.accuracy ?? 0)} m. Yardages may move while the signal improves.`
        : locationStatus === "searching" || locationStatus === "requestingPermission"
          ? "Finding an accurate GPS position…"
          : locationStatus === "unavailable"
            ? "Location services are unavailable. Scoring remains available offline."
            : "GPS ready";

  return (
    <View style={s.screen}>
      <GolfMap hole={hole} golfer={golfer} viewport={viewport} demoMode={demoMode} target={target} targetYards={targetYards} holeShots={holeShots} onTargetChange={setTarget} />

      <View style={[s.topOverlay, { top: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.replace("/golf")} style={s.circleButton}><Ionicons name="chevron-down" size={22} color={colors.ink} /></Pressable>
        <View style={s.holeHeader}>
          <Text style={s.holeEyebrow}>{session.course.name.toUpperCase()}</Text>
          <Text style={s.holeTitle}>HOLE {hole.number} <Text style={s.holeMeta}>· PAR {hole.par} · {hole.yardsByTee[session.tee.name.toLowerCase()] ?? hole.yardsByTee[session.tee.id] ?? "—"} YDS</Text></Text>
        </View>
        <Pressable onPress={() => setSheet("info")} style={s.circleButton}><Ionicons name="ellipsis-horizontal" size={21} color={colors.ink} /></Pressable>
      </View>

      <View style={[s.statusPill, { top: insets.top + 76 }]}>
        <View style={[s.statusDot, { backgroundColor: locationStatus === "ready" || demoMode ? colors.lime : colors.warning }]} />
        <Text numberOfLines={1} style={s.statusText}>{demoMode ? "DEMO GPS" : locationStatus === "ready" ? `GPS ±${Math.round(location?.accuracy ?? 0)}m` : locationStatus.replace(/([A-Z])/g, " $1").toUpperCase()}</Text>
      </View>

      {target && targetYards != null ? (
        <View style={s.targetBadge}><Text style={s.targetNumber}>{targetYards}</Text><Text style={s.targetLabel}>YDS TO TARGET</Text><Pressable onPress={() => setTarget(null)}><Ionicons name="close-circle" size={22} color={colors.muted} /></Pressable></View>
      ) : null}

      <View style={[s.bottom, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <View style={s.yardageCard}>
          <View style={s.sideYardage}><Text style={s.yardageLabel}>BACK</Text><Text style={s.sideNumber}>{yardages.back ?? "—"}</Text></View>
          <View style={s.centerYardage}><Text style={[s.yardageLabel, { color: colors.lime }]}>CENTER</Text><Text style={s.centerNumber}>{yardages.center ?? "—"}</Text></View>
          <View style={s.sideYardage}><Text style={s.yardageLabel}>FRONT</Text><Text style={s.sideNumber}>{yardages.front ?? "—"}</Text></View>
        </View>
        <View style={s.controls}>
          <Pressable onPress={() => setSheet("score")} style={s.control}><Ionicons name="create-outline" size={21} color={colors.ink} /><Text style={s.controlText}>Score</Text></Pressable>
          <Pressable onPress={() => setSheet("shot")} style={[s.control, s.trackControl]}><Ionicons name="locate" size={22} color={colors.night} /><Text style={[s.controlText, { color: colors.night }]}>Track shot</Text></Pressable>
          <Pressable onPress={() => setSheet("info")} style={s.control}><Ionicons name="information-circle-outline" size={21} color={colors.ink} /><Text style={s.controlText}>Hole info</Text></Pressable>
        </View>
        <View style={s.navigator}>
          <Pressable disabled={hole.number === 1} onPress={() => goToHole(hole.number - 1)} style={s.navSide}><Ionicons name="chevron-back" color={hole.number === 1 ? colors.line : colors.ink} size={20} /><Text style={s.navText}>Previous</Text></Pressable>
          <View style={s.navCurrent}><Text style={s.navCurrentText}>Hole {hole.number} of {session.course.holeData.length}</Text></View>
          {hole.number === session.course.holeData.length ? (
            <Pressable onPress={finish} style={s.navSide}><Text style={[s.navText, { color: colors.lime }]}>Finish</Text><Ionicons name="checkmark" color={colors.lime} size={20} /></Pressable>
          ) : (
            <Pressable onPress={() => goToHole(hole.number + 1)} style={s.navSide}><Text style={s.navText}>Next</Text><Ionicons name="chevron-forward" color={colors.ink} size={20} /></Pressable>
          )}
        </View>
      </View>

      <BottomSheet visible={sheet === "score"} title={`Hole ${hole.number} score`} onClose={() => setSheet(null)}>
        <View style={s.sheetContent}>
          <View style={s.scoreLine}><View><Text style={s.sheetLabel}>STROKES</Text><Text style={s.sheetHint}>Par {hole.par}</Text></View><NumberStepper value={score.strokes} min={1} max={15} onChange={(strokes) => updateScore(hole.number, { strokes })} /></View>
          <View style={s.scoreLine}><View><Text style={s.sheetLabel}>PUTTS</Text><Text style={s.sheetHint}>Count strokes on the green</Text></View><NumberStepper value={score.putts} min={0} max={8} onChange={(putts) => updateScore(hole.number, { putts })} /></View>
          {hole.par !== 3 ? <><Text style={s.sheetLabel}>FAIRWAY</Text><View style={s.chips}>{(["hit", "left", "right", "short", "long"] as const).map((item) => <Chip key={item} label={item.toUpperCase()} active={score.fairway === item} onPress={() => updateScore(hole.number, { fairway: item })} />)}</View></> : null}
          <Text style={s.sheetLabel}>GREEN IN REGULATION</Text><View style={s.chips}><Chip label="YES" active={score.gir} onPress={() => updateScore(hole.number, { gir: true })} /><Chip label="NO" active={!score.gir} onPress={() => updateScore(hole.number, { gir: false })} /></View>
          <View style={s.scoreLine}><View><Text style={s.sheetLabel}>PENALTIES</Text></View><NumberStepper value={score.penalties} min={0} max={8} onChange={(penalties) => updateScore(hole.number, { penalties })} /></View>
          <Button label={hole.number === session.course.holeData.length ? "Save score and finish" : "Save and go to next hole"} icon="checkmark" onPress={() => { setSheet(null); if (hole.number === session.course.holeData.length) finish(); else goToHole(hole.number + 1); }} />
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === "shot"} title="Add a shot" onClose={() => setSheet(null)}>
        <View style={s.sheetContent}>
          <Text style={s.sheetLabel}>CLUB</Text><View style={s.chips}>{clubs.map((item) => <Chip key={item} label={item} active={club === item} onPress={() => setClub(item)} />)}</View>
          <Text style={s.sheetLabel}>LIE</Text><View style={s.chips}>{lies.map((item) => <Chip key={item} label={item.toUpperCase()} active={lie === item} onPress={() => setLie(item)} />)}</View>
          <Text style={s.sheetLabel}>RESULT</Text><View style={s.chips}>{outcomes.map((item) => <Chip key={item} label={item.replace("-", " ").toUpperCase()} active={outcome === item} onPress={() => setOutcome(item)} />)}</View>
          <StatusBanner title={target ? `${targetYards ?? 0} yard manual shot` : "Current GPS position"} message={target ? "The map target will be used as the shot endpoint." : "Tap the map first to place a precise endpoint, or save at the current GPS position."} />
          <Button label="Save manual shot" icon="add" onPress={() => recordShot("manual")} />
          {holeShots.length ? <Button label="Undo last shot" variant="ghost" icon="arrow-undo" onPress={() => { undoLastShot(); setSheet(null); }} /> : null}
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === "info"} title={`Hole ${hole.number} information`} onClose={() => setSheet(null)}>
        <View style={s.sheetContent}>
          <View style={s.infoStats}><Stat label="Par" value={hole.par} /><Stat label="Handicap" value={hole.handicap ?? "—"} /><Stat label="Shots" value={holeShots.length} emphasis /></View>
          <Text style={s.sheetLabel}>LIVE LEADERBOARD · THROUGH {hole.number}</Text>
          <Card style={s.leaderboard}>
            {session.match.participants.map((participant) => {
              const participantScores = session.participantScores[participant.id] ?? session.scores;
              const currentScore = participantScores.find((item) => item.hole === hole.number)?.strokes ?? hole.par;
              const played = participantScores.filter((item) => item.hole <= hole.number);
              const relative = played.reduce((total, item) => total + item.strokes - item.par, 0);
              return (
                <View key={participant.id} style={s.leaderRow}>
                  <View style={s.leaderAvatar}><Text style={s.leaderInitials}>{participant.initials}</Text></View>
                  <View style={s.leaderCopy}><Text style={s.leaderName}>{participant.name}</Text><Text style={s.leaderMeta}>{relative === 0 ? "E" : relative > 0 ? `+${relative}` : relative} · H{hole.number}: {currentScore}</Text></View>
                  <NumberStepper value={currentScore} min={1} max={15} onChange={(strokes) => updateParticipantScore(participant.id, hole.number, strokes)} />
                </View>
              );
            })}
          </Card>
          <StatusBanner title={locationStatus === "ready" || demoMode ? "Location ready" : "Location status"} message={gpsMessage} tone={locationStatus === "permissionDenied" || locationStatus === "unavailable" ? "warning" : "info"} />
          <Card variant="outline"><Text style={s.sheetLabel}>HAZARDS</Text><Text style={s.infoBody}>{hole.hazards.length ? `${hole.hazards.length} mapped hazard${hole.hazards.length === 1 ? "" : "s"}. Tap markers for details.` : "No mapped hazards are available for this hole."}</Text></Card>
          <Text style={s.attribution}>{session.course.attribution.text}</Text>
        </View>
      </BottomSheet>

      <BottomSheet visible={Boolean(session.pendingCandidate)} title="Shot detected" onClose={dismissCandidate}>
        <View style={s.sheetContent}>
          <View style={s.candidateHero}><Text style={s.candidateNumber}>{session.pendingCandidate?.distanceYards}</Text><Text style={s.candidateUnit}>YARDS</Text><Pill label={`${Math.round((session.pendingCandidate?.confidence ?? 0) * 100)}% CONFIDENCE`} tone="accent" icon="sparkles" /></View>
          <StatusBanner title="Confirm before it counts" message="GPS movement suggested this shot. Check the club, lie, and result, or dismiss it if you moved without hitting." tone="warning" />
          <Text style={s.sheetLabel}>CLUB</Text><View style={s.chips}>{clubs.map((item) => <Chip key={item} label={item} active={club === item} onPress={() => setClub(item)} />)}</View>
          <Text style={s.sheetLabel}>LIE</Text><View style={s.chips}>{lies.map((item) => <Chip key={item} label={item.toUpperCase()} active={lie === item} onPress={() => setLie(item)} />)}</View>
          <Text style={s.sheetLabel}>RESULT</Text><View style={s.chips}>{outcomes.map((item) => <Chip key={item} label={item.replace("-", " ").toUpperCase()} active={outcome === item} onPress={() => setOutcome(item)} />)}</View>
          <Button label="Confirm shot" icon="checkmark" onPress={() => recordShot("candidate")} />
          <Button label="Dismiss suggestion" variant="ghost" onPress={dismissCandidate} />
        </View>
      </BottomSheet>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  missing: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, padding: spacing.xl, backgroundColor: colors.canvas },
  missingTitle: { ...typography.title },
  topOverlay: { position: "absolute", left: spacing.md, right: spacing.md, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  circleButton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.overlay, borderWidth: 1, borderColor: "rgba(255,255,255,.18)", alignItems: "center", justifyContent: "center", boxShadow: shadows.card },
  holeHeader: { flex: 1, minHeight: 52, backgroundColor: colors.overlay, borderRadius: radius.md, borderWidth: 1, borderColor: "rgba(255,255,255,.18)", paddingHorizontal: spacing.md, justifyContent: "center", boxShadow: shadows.card },
  holeEyebrow: { ...typography.caption, fontSize: 9, color: colors.lime, fontWeight: "900", letterSpacing: 0.8 },
  holeTitle: { ...typography.heading, fontSize: 17 },
  holeMeta: { ...typography.label, color: colors.muted },
  statusPill: { position: "absolute", left: spacing.lg, minHeight: 28, paddingHorizontal: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.overlay, flexDirection: "row", alignItems: "center", gap: spacing.xs, borderWidth: 1, borderColor: "rgba(255,255,255,.15)" },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { ...typography.caption, fontSize: 9, fontWeight: "900", maxWidth: 160 },
  targetBadge: { position: "absolute", top: "25%", alignSelf: "center", flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.overlay, borderRadius: radius.md, borderWidth: 1, borderColor: colors.lime, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, boxShadow: shadows.raised },
  targetNumber: { ...typography.heading, color: colors.lime, fontVariant: ["tabular-nums"] },
  targetLabel: { ...typography.caption, fontWeight: "900" },
  bottom: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.overlay, borderTopWidth: 1, borderTopColor: "rgba(255,255,255,.15)", paddingHorizontal: spacing.md, paddingTop: spacing.sm, gap: spacing.sm, boxShadow: shadows.overlay },
  yardageCard: { minHeight: 82, flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  sideYardage: { flex: 1, alignItems: "center" },
  centerYardage: { flex: 1.25, alignItems: "center", borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.line },
  yardageLabel: { ...typography.caption, fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  sideNumber: { ...typography.title, fontSize: 29, fontVariant: ["tabular-nums"] },
  centerNumber: { ...typography.yardage, color: colors.lime },
  controls: { flexDirection: "row", gap: spacing.sm },
  control: { flex: 1, minHeight: 52, borderRadius: radius.md, backgroundColor: colors.cardRaised, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center", gap: 2 },
  trackControl: { backgroundColor: colors.lime, borderColor: colors.lime },
  controlText: { ...typography.caption, color: colors.ink, fontWeight: "800" },
  navigator: { minHeight: 42, flexDirection: "row", alignItems: "center" },
  navSide: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xs, minHeight: 42 },
  navText: { ...typography.caption, color: colors.ink },
  navCurrent: { flex: 1.2, alignItems: "center" },
  navCurrentText: { ...typography.label },
  sheetContent: { gap: spacing.lg, paddingBottom: spacing.xl },
  sheetLabel: { ...typography.caption, fontWeight: "900", letterSpacing: 1, color: colors.ink },
  sheetHint: { ...typography.caption },
  scoreLine: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 64, borderBottomWidth: 1, borderBottomColor: colors.line },
  numberStepper: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  numberButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.cardRaised, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  numberValue: { ...typography.title, minWidth: 38, textAlign: "center", fontVariant: ["tabular-nums"] },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  infoStats: { flexDirection: "row", gap: spacing.sm },
  infoBody: { ...typography.body, color: colors.muted, marginTop: spacing.sm },
  leaderboard: { paddingVertical: spacing.xs },
  leaderRow: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  leaderAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center" },
  leaderInitials: { ...typography.caption, color: colors.lime, fontWeight: "900" },
  leaderCopy: { flex: 1 },
  leaderName: { ...typography.label },
  leaderMeta: { ...typography.caption },
  attribution: { ...typography.caption, textAlign: "center" },
  candidateHero: { alignItems: "center", gap: spacing.xs, paddingVertical: spacing.md },
  candidateNumber: { ...typography.yardage, fontSize: 64, lineHeight: 68, color: colors.lime },
  candidateUnit: { ...typography.caption, fontWeight: "900", letterSpacing: 1.4 },
});
