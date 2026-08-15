import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetch } from "expo/fetch";
import { demoCourse } from "./demo-course";
import {
  Coordinate,
  CourseGeometry,
  CourseSummary,
  HazardGeometry,
  HoleGeometry,
  PolygonGeometry,
  TeeSet,
} from "./types";

const API_BASE = "https://api.opengolfapi.org";
const CACHE_PREFIX = "dbc-course-v1:";
const ATTRIBUTION = {
  provider: "OpenGolfAPI" as const,
  license: "ODbL-1.0" as const,
  text: "OpenGolfAPI, ODbL 1.0 · © OpenStreetMap contributors",
  url: "https://opengolfapi.org/attribution",
};

type OpenGolfSearchItem = {
  id: string;
  name?: string;
  course_name?: string;
  city?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
  par?: number;
  holes?: number;
  type?: string;
};

function coordinate(value: unknown): Coordinate | undefined {
  if (!value) return undefined;
  if (Array.isArray(value) && value.length >= 2 && value.every((item) => typeof item === "number")) {
    return { longitude: Number(value[0]), latitude: Number(value[1]) };
  }
  if (typeof value === "object") {
    const object = value as Record<string, unknown>;
    const latitude = Number(object.latitude ?? object.lat);
    const longitude = Number(object.longitude ?? object.lng ?? object.lon);
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) return { latitude, longitude };
  }
  return undefined;
}

function polygon(value: unknown): PolygonGeometry | undefined {
  const raw = typeof value === "object" && value && "coordinates" in value
    ? (value as { coordinates: unknown }).coordinates
    : value;
  if (!Array.isArray(raw)) return undefined;
  const source = Array.isArray(raw[0]) && Array.isArray((raw[0] as unknown[])[0]) ? (raw[0] as unknown[]) : raw;
  const points = source.map(coordinate).filter((point): point is Coordinate => Boolean(point));
  if (points.length < 3) return undefined;
  return { type: "Polygon", coordinates: [[...points, points[0]]] };
}

function hazard(value: unknown, hole: number, index: number): HazardGeometry | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const rawKind = String(item.kind ?? item.type ?? item.hazard_type ?? "other").toLowerCase();
  const kind = rawKind.includes("bunker") || rawKind.includes("sand")
    ? "bunker"
    : rawKind.includes("water") || rawKind.includes("lake")
      ? "water"
      : "other";
  const shape = polygon(item.polygon ?? item.geometry ?? item.coordinates);
  const point = coordinate(item.point ?? item.center ?? item.coordinate);
  if (!shape && !point) return null;
  return { id: String(item.id ?? `hazard-${hole}-${index}`), kind, name: item.name ? String(item.name) : undefined, polygon: shape, point };
}

function normalizeSummary(item: OpenGolfSearchItem): CourseSummary {
  return {
    id: item.id,
    name: item.name ?? item.course_name ?? "Unnamed course",
    city: item.city ?? "Unknown city",
    state: item.state ?? "",
    center: { latitude: Number(item.latitude ?? item.lat ?? 0), longitude: Number(item.longitude ?? item.lng ?? 0) },
    par: Number(item.par ?? 72),
    holes: Number(item.holes ?? 18),
    type: item.type,
    geometryReady: false,
    attribution: ATTRIBUTION,
  };
}

function normalizeDetail(raw: Record<string, unknown>): CourseGeometry {
  const summary = normalizeSummary({
    id: String(raw.id),
    course_name: String(raw.course_name ?? raw.name ?? "Unnamed course"),
    city: String(raw.city ?? "Unknown city"),
    state: String(raw.state ?? ""),
    lat: Number(raw.lat ?? raw.latitude ?? 0),
    lng: Number(raw.lng ?? raw.longitude ?? 0),
    par: Number(raw.par ?? 72),
    holes: Number(raw.holes ?? 18),
    type: raw.type ? String(raw.type) : undefined,
  });
  const rawTees = Array.isArray(raw.tees) ? raw.tees as Record<string, unknown>[] : [];
  const tees: TeeSet[] = rawTees.map((tee, index) => ({
    id: String(tee.tee_key ?? tee.id ?? `tee-${index}`),
    name: String(tee.tee_name ?? tee.name ?? `Tee ${index + 1}`),
    color: String(tee.tee_color ?? "green"),
    gender: tee.gender ? String(tee.gender) : undefined,
    rating: tee.course_rating == null ? undefined : Number(tee.course_rating),
    slope: tee.slope == null ? undefined : Number(tee.slope),
    par: Number(tee.par ?? summary.par),
    yardage: Number(tee.yardage ?? 0),
  }));
  const rawHoles = Array.isArray(raw.holes_data) ? raw.holes_data as Record<string, unknown>[] : [];
  const holeData: HoleGeometry[] = rawHoles.map((hole, index) => {
    const green = (hole.green && typeof hole.green === "object" ? hole.green : {}) as Record<string, unknown>;
    const hazards = (Array.isArray(hole.hazards) ? hole.hazards : [])
      .map((item, hazardIndex) => hazard(item, Number(hole.number ?? index + 1), hazardIndex))
      .filter((item): item is HazardGeometry => Boolean(item));
    const yardsByTee = Object.fromEntries(
      Object.entries((hole.yardages && typeof hole.yardages === "object" ? hole.yardages : {}) as Record<string, unknown>)
        .map(([key, value]) => [key.toLowerCase(), Number(value)]),
    );
    return {
      number: Number(hole.number ?? index + 1),
      par: Number(hole.par ?? 4),
      handicap: hole.handicap_index == null ? undefined : Number(hole.handicap_index),
      yardsByTee,
      tee: coordinate(hole.tee_coords),
      fairway: polygon(hole.fairway_polygon),
      green: polygon(hole.green_polygon),
      greenFront: coordinate(green.front),
      greenCenter: coordinate(green.center),
      greenBack: coordinate(green.back),
      hazards,
    };
  });
  const geometryReady = holeData.some((hole) => Boolean(hole.greenCenter && hole.tee));
  return {
    ...summary,
    geometryReady,
    address: raw.address ? String(raw.address) : undefined,
    tees: tees.length ? tees : [{ id: "default", name: "Default", color: "green", par: summary.par, yardage: Number(raw.yardage ?? 0) }],
    holeData: holeData.length ? holeData : Array.from({ length: summary.holes }, (_, index) => ({ number: index + 1, par: 4, yardsByTee: {}, hazards: [] })),
    downloadedAt: new Date().toISOString(),
  };
}

async function responseJson(response: Response) {
  if (!response.ok) throw new Error(`OpenGolfAPI request failed (${response.status})`);
  return response.json() as Promise<Record<string, unknown>>;
}

export async function searchCourses(query: string, signal?: AbortSignal): Promise<CourseSummary[]> {
  const trimmed = query.trim();
  if (!trimmed) return [demoCourse];
  const response = await fetch(`${API_BASE}/v1/courses/search?q=${encodeURIComponent(trimmed)}`, { signal });
  const body = await responseJson(response);
  const items = Array.isArray(body.courses) ? body.courses as OpenGolfSearchItem[] : [];
  const results = items.map(normalizeSummary);
  return trimmed.toLowerCase().includes("demo") ? [demoCourse, ...results] : results;
}

export async function getCourse(course: CourseSummary, signal?: AbortSignal): Promise<CourseGeometry> {
  if (course.id === demoCourse.id) return demoCourse;
  const cacheKey = `${CACHE_PREFIX}${course.id}`;
  try {
    const response = await fetch(`${API_BASE}/api/v1/courses/${encodeURIComponent(course.id)}`, { signal });
    const normalized = normalizeDetail(await responseJson(response));
    await AsyncStorage.setItem(cacheKey, JSON.stringify(normalized));
    return normalized;
  } catch (error) {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as CourseGeometry;
    throw error;
  }
}

export async function getCachedCourse(id: string) {
  if (id === demoCourse.id) return demoCourse;
  const cached = await AsyncStorage.getItem(`${CACHE_PREFIX}${id}`);
  return cached ? JSON.parse(cached) as CourseGeometry : null;
}
