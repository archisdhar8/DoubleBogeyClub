import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { colors, radius, shadow, spacing } from "../theme";
import { User } from "../types";
export function Avatar({ user, size = 44 }: { user: User; size?: number }) {
  return (
    <View
      style={[
        s.avatarRing,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <View
        style={[
          s.avatar,
          {
            width: size - 4,
            height: size - 4,
            borderRadius: (size - 4) / 2,
            backgroundColor: user.color,
          },
        ]}
      >
        <Text style={[s.avatarText, { fontSize: size * 0.31 }]}>
          {user.initials}
        </Text>
      </View>
    </View>
  );
}
export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        variant === "primary"
          ? s.primary
          : variant === "secondary"
            ? s.secondary
            : s.ghost,
        pressed && { opacity: 0.78 },
        disabled && { opacity: 0.55 },
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={18}
          color={variant === "primary" ? colors.white : colors.forest}
        />
      )}
      <Text
        style={[
          s.buttonText,
          { color: variant === "primary" ? colors.white : colors.forest },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function ScreenHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
        <Text style={s.title}>{title}</Text>
      </View>
      {action}
    </View>
  );
}
export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      <Text style={[s.chipText, active && { color: colors.white }]}>
        {label}
      </Text>
    </Pressable>
  );
}
export function SectionTitle({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: string;
}) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.section}>{children}</Text>
      {action && <Text style={s.link}>{action}</Text>}
    </View>
  );
}
export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; icon: keyof typeof Ionicons.glyphMap }[];
  onChange: (value: T) => void;
}) {
  return (
    <View style={s.segmented}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[s.segment, active && s.segmentActive]}
          >
            <Ionicons
              name={option.icon}
              size={17}
              color={active ? colors.night : colors.muted}
            />
            <Text style={[s.segmentText, active && s.segmentTextActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  avatarRing: {
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,.75)",
  },
  avatar: { alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#fff", fontWeight: "800" },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.night },
  secondary: { backgroundColor: colors.limeSoft },
  ghost: { backgroundColor: "transparent" },
  buttonText: { fontSize: 14, fontWeight: "900", letterSpacing: -0.1 },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: "rgba(13,25,20,.07)",
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.forest2,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    letterSpacing: -1.4,
    color: colors.ink,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: "#E6E9DF",
    borderWidth: 1,
    borderColor: "transparent",
  },
  chipActive: { backgroundColor: colors.night, borderColor: colors.night },
  chipText: { fontWeight: "700", fontSize: 13, color: colors.ink },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  section: {
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: -0.4,
    color: colors.ink,
  },
  link: { fontSize: 13, fontWeight: "800", color: colors.forest2 },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#E3E7DE",
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  segment: {
    flex: 1,
    minHeight: 48,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  segmentActive: { backgroundColor: colors.lime },
  segmentText: { fontSize: 13, fontWeight: "800", color: colors.muted },
  segmentTextActive: { color: colors.night, fontWeight: "900" },
});
