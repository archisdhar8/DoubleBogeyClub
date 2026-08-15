import { offsetCoordinate } from "./geo";
import { Coordinate, CourseGeometry, HoleGeometry } from "./types";

const center = { latitude: 37.7904944, longitude: -122.4597914 };
const pars = [4, 5, 4, 3, 4, 4, 3, 4, 5, 5, 4, 4, 3, 4, 3, 4, 4, 5];
const yards = [372, 472, 385, 130, 307, 388, 219, 378, 524, 501, 419, 453, 180, 344, 171, 382, 350, 506];

function polygon(points: Coordinate[]) {
  return { type: "Polygon" as const, coordinates: [[...points, points[0]]] };
}

function buildHole(number: number): HoleGeometry {
  const row = Math.floor((number - 1) / 3);
  const column = (number - 1) % 3;
  const direction = number % 2 === 0 ? -1 : 1;
  const base = offsetCoordinate(center, (row - 2.5) * 150, (column - 1) * 130);
  const tee = offsetCoordinate(base, -115 * direction, -35);
  const greenCenter = offsetCoordinate(base, 115 * direction, 35);
  const greenFront = offsetCoordinate(greenCenter, -10 * direction, 0);
  const greenBack = offsetCoordinate(greenCenter, 10 * direction, 0);
  const fairwayA = offsetCoordinate(tee, 30 * direction, -18);
  const fairwayB = offsetCoordinate(tee, 70 * direction, 15);
  const fairwayC = offsetCoordinate(greenCenter, -28 * direction, 20);
  const fairwayD = offsetCoordinate(greenCenter, -50 * direction, -20);
  return {
    number,
    par: pars[number - 1],
    handicap: number,
    yardsByTee: { black: yards[number - 1], white: Math.max(90, yards[number - 1] - 24), blue: Math.max(80, yards[number - 1] - 52) },
    tee,
    fairway: polygon([fairwayA, fairwayB, fairwayC, fairwayD]),
    green: polygon([
      offsetCoordinate(greenCenter, 8, -9),
      offsetCoordinate(greenCenter, 10, 8),
      offsetCoordinate(greenCenter, -8, 10),
      offsetCoordinate(greenCenter, -10, -8),
    ]),
    greenFront,
    greenCenter,
    greenBack,
    hazards: number % 3 === 0 ? [{ id: `demo-${number}-bunker`, kind: "bunker", point: offsetCoordinate(greenCenter, -22, 15) }] : [],
  };
}

export const demoCourse: CourseGeometry = {
  id: "dbc-demo-course",
  name: "DBC GPS Demo Course",
  city: "San Francisco",
  state: "CA",
  center,
  par: 72,
  holes: 18,
  type: "Interactive demo",
  geometryReady: true,
  address: "Demo geometry near Presidio Golf Course",
  attribution: { provider: "Double Bogey Club Demo", license: "Demo data", text: "Synthetic geometry for product testing — not for real play." },
  tees: [
    { id: "black", name: "Black", color: "#1C211E", par: 72, yardage: yards.reduce((sum, value) => sum + value, 0), rating: 72.5, slope: 136 },
    { id: "white", name: "White", color: "#F4F5F1", par: 72, yardage: yards.reduce((sum, value) => sum + Math.max(90, value - 24), 0), rating: 71, slope: 133 },
    { id: "blue", name: "Blue", color: "#4F7FE8", par: 72, yardage: yards.reduce((sum, value) => sum + Math.max(80, value - 52), 0), rating: 69.4, slope: 128 },
  ],
  holeData: Array.from({ length: 18 }, (_, index) => buildHole(index + 1)),
  downloadedAt: new Date(0).toISOString(),
};
