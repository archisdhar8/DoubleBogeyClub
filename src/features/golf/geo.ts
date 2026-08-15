import { Coordinate, HoleGeometry } from "./types";

const EARTH_RADIUS_METERS = 6_371_008.8;
const METERS_TO_YARDS = 1.0936133;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

export function distanceMeters(a: Coordinate, b: Coordinate) {
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const deltaLat = radians(b.latitude - a.latitude);
  const deltaLng = radians(b.longitude - a.longitude);
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function distanceYards(a?: Coordinate | null, b?: Coordinate | null) {
  if (!a || !b) return null;
  return Math.round(distanceMeters(a, b) * METERS_TO_YARDS);
}

export function yardagesToGreen(location: Coordinate | null, hole: HoleGeometry) {
  return {
    front: distanceYards(location, hole.greenFront),
    center: distanceYards(location, hole.greenCenter),
    back: distanceYards(location, hole.greenBack),
  };
}

export function midpoint(a: Coordinate, b: Coordinate): Coordinate {
  return { latitude: (a.latitude + b.latitude) / 2, longitude: (a.longitude + b.longitude) / 2 };
}

export function offsetCoordinate(origin: Coordinate, northMeters: number, eastMeters: number): Coordinate {
  const latitude = origin.latitude + northMeters / 111_320;
  const longitude = origin.longitude + eastMeters / (111_320 * Math.cos(radians(origin.latitude)));
  return { latitude, longitude };
}

export function boundsForPoints(points: Coordinate[]) {
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  return {
    minLatitude: Math.min(...latitudes),
    maxLatitude: Math.max(...latitudes),
    minLongitude: Math.min(...longitudes),
    maxLongitude: Math.max(...longitudes),
  };
}
