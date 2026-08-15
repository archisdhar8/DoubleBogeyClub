import React, { useEffect, useRef } from "react";
import { Platform, StyleSheet } from "react-native";
import MapView, { Marker, Polygon, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import { colors } from "../../../theme";
import { GolfMapProps } from "./golf-map";

export default function GolfMap({ hole, golfer, viewport, demoMode, target, targetYards, holeShots, onTargetChange }: GolfMapProps) {
  const mapRef = useRef<MapView>(null);
  const region = {
    latitude: viewport.center.latitude,
    longitude: viewport.center.longitude,
    latitudeDelta: viewport.latitudeDelta,
    longitudeDelta: viewport.longitudeDelta,
  };

  useEffect(() => {
    mapRef.current?.animateToRegion(region, 450);
    onTargetChange(null);
  }, [hole.number]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
      mapType="satellite"
      initialRegion={region}
      showsCompass={false}
      showsScale={false}
      showsUserLocation={!demoMode}
      showsMyLocationButton={false}
      onPress={(event) => onTargetChange(event.nativeEvent.coordinate)}
    >
      {hole.fairway ? <Polygon coordinates={hole.fairway.coordinates[0]} fillColor="rgba(105,230,122,.18)" strokeColor="rgba(105,230,122,.65)" strokeWidth={2} /> : null}
      {hole.green ? <Polygon coordinates={hole.green.coordinates[0]} fillColor="rgba(105,230,122,.48)" strokeColor={colors.lime} strokeWidth={2} /> : null}
      {hole.tee ? <Marker coordinate={hole.tee} title={`Hole ${hole.number} tee`} pinColor={colors.white} /> : null}
      {hole.greenCenter ? <Marker coordinate={hole.greenCenter} title="Green center" pinColor={colors.lime} /> : null}
      {hole.hazards.map((hazard) => hazard.polygon ? (
        <Polygon key={hazard.id} coordinates={hazard.polygon.coordinates[0]} fillColor={hazard.kind === "water" ? "rgba(91,157,255,.5)" : "rgba(244,201,93,.45)"} strokeColor={hazard.kind === "water" ? colors.water : colors.warning} />
      ) : hazard.point ? <Marker key={hazard.id} coordinate={hazard.point} title={hazard.name ?? hazard.kind} pinColor={hazard.kind === "water" ? colors.water : colors.warning} /> : null)}
      {target ? <Marker coordinate={target} draggable onDrag={(event) => onTargetChange(event.nativeEvent.coordinate)} onDragEnd={(event) => onTargetChange(event.nativeEvent.coordinate)} pinColor={colors.lime} title={targetYards == null ? "Target" : `${targetYards} yards`} /> : null}
      {golfer && target ? <Polyline coordinates={[golfer, target]} strokeColor={colors.lime} strokeWidth={3} lineDashPattern={[7, 6]} /> : null}
      {holeShots.map((shot) => <Polyline key={shot.id} coordinates={[shot.start, shot.end]} strokeColor={colors.white} strokeWidth={3} />)}
    </MapView>
  );
}
