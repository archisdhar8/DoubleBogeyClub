import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, spacing, typography } from "../../../theme";
import { Coordinate, GolfMapViewport, HoleGeometry, TrackedShot } from "../types";

export type GolfMapProps = {
  hole: HoleGeometry;
  golfer: Coordinate | null;
  viewport: GolfMapViewport;
  demoMode: boolean;
  target: Coordinate | null;
  targetYards: number | null;
  holeShots: TrackedShot[];
  onTargetChange(target: Coordinate | null): void;
};

// Web fallback. Metro selects golf-map.native.tsx on iOS and Android.
export default function GolfMap(_props: GolfMapProps) {
  return (
    <View style={s.webMap}>
      <Ionicons name="map" size={42} color={colors.lime} />
      <Text style={s.webMapTitle}>Map preview</Text>
      <Text style={s.webMapBody}>Open this route in Expo Go on iOS or Android for live satellite GPS.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  webMap: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center", padding: spacing.xl, backgroundColor: colors.cardRaised },
  webMapTitle: { ...typography.heading, marginTop: spacing.md },
  webMapBody: { ...typography.body, color: colors.muted, textAlign: "center", marginTop: spacing.sm },
});
