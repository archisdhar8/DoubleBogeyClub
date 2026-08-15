import { TextStyle, ViewStyle } from "react-native";

/**
 * Double Bogey Club's single, dark-only design system.
 * Legacy color names remain as semantic aliases while existing screens migrate.
 */
export const colors = {
  canvas: "#050806",
  card: "#111713",
  cardRaised: "#172019",
  surfaceMuted: "#0B100D",
  forest: "#0B5D2A",
  forest2: "#169447",
  lime: "#69E67A",
  limeSoft: "#173B22",
  ink: "#F4F5F1",
  ink2: "#D9DED9",
  muted: "#9BA69E",
  line: "#273129",
  sand: "#18201A",
  danger: "#FF735F",
  coral: "#FF8B72",
  night: "#050806",
  blue: "#79A7FF",
  white: "#FFFFFF",
  success: "#69E67A",
  warning: "#F4C95D",
  water: "#5B9DFF",
  black: "#000000",
  overlay: "rgba(5,8,6,.82)",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: "900",
    letterSpacing: -1.4,
    color: colors.ink,
  },
  title: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: "900",
    letterSpacing: -0.8,
    color: colors.ink,
  },
  heading: {
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "800",
    color: colors.ink,
  },
  body: {
    fontSize: 16,
    lineHeight: 23,
    fontWeight: "500",
    color: colors.ink2,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "800",
    color: colors.ink,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600",
    color: colors.muted,
  },
  yardage: {
    fontSize: 46,
    lineHeight: 50,
    fontWeight: "900",
    letterSpacing: -1.8,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
} as const satisfies Record<string, TextStyle>;

export const shadows = {
  card: "0 2px 10px rgba(0, 0, 0, 0.24)",
  raised: "0 8px 24px rgba(0, 0, 0, 0.34)",
  overlay: "0 14px 36px rgba(0, 0, 0, 0.48)",
} as const;

// Kept for existing callers while removing legacy platform shadow props.
export const shadow = { boxShadow: shadows.card } as ViewStyle;

export const motion = { fast: 150, base: 250, slow: 400 } as const;
