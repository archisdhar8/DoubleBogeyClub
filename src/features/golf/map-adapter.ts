import { boundsForPoints, midpoint } from "./geo";
import { Coordinate, GolfMapAdapter, GolfMapViewport, HoleGeometry } from "./types";

function holePoints(hole: HoleGeometry) {
  return [
    hole.tee,
    hole.greenFront,
    hole.greenCenter,
    hole.greenBack,
    ...(hole.fairway?.coordinates[0] ?? []),
  ].filter((point): point is Coordinate => Boolean(point));
}

export const golfMapAdapter: GolfMapAdapter = {
  fitHole(hole, golfer): GolfMapViewport {
    const points = [...holePoints(hole), ...(golfer ? [golfer] : [])];
    if (!points.length) {
      return { center: { latitude: 37.7904944, longitude: -122.4597914 }, latitudeDelta: 0.008, longitudeDelta: 0.008 };
    }
    if (points.length === 1) return { center: points[0], latitudeDelta: 0.006, longitudeDelta: 0.006 };
    const bounds = boundsForPoints(points);
    return {
      center: midpoint(
        { latitude: bounds.minLatitude, longitude: bounds.minLongitude },
        { latitude: bounds.maxLatitude, longitude: bounds.maxLongitude },
      ),
      latitudeDelta: Math.max(0.0028, (bounds.maxLatitude - bounds.minLatitude) * 1.55),
      longitudeDelta: Math.max(0.0028, (bounds.maxLongitude - bounds.minLongitude) * 1.55),
    };
  },
};
