import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextProps,
  View,
  ViewStyle,
} from "react-native";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "../theme";
import { User } from "../types";

export function AppText({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: keyof typeof typography }) {
  return <Text {...props} style={[typography[variant], style]} />;
}

export function Avatar({ user, size = 44 }: { user: User; size?: number }) {
  return (
    <View
      style={[
        s.avatarRing,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      {user.avatarUri ? (
        <Image
          source={{ uri: user.avatarUri }}
          style={{ width: size - 4, height: size - 4, borderRadius: size / 2 }}
        />
      ) : (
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
      )}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const foreground =
    variant === "primary"
      ? colors.night
      : variant === "danger"
        ? colors.white
        : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        s[`button_${size}`],
        s[`button_${variant}`],
        pressed && s.pressed,
        (disabled || loading) && s.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={foreground} />}
          <Text style={[s.buttonText, { color: foreground }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  style,
  variant = "default",
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: "default" | "raised" | "outline";
}) {
  return <View style={[s.card, s[`card_${variant}`], style]}>{children}</View>;
}

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={s.header}>
      <View style={s.headerCopy}>
        {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
        <Text style={s.title}>{title}</Text>
        {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

export function Pill({
  label,
  tone = "neutral",
  icon,
}: {
  label: string;
  tone?: "neutral" | "accent" | "success" | "warning";
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={[s.pill, s[`pill_${tone}`]]}>
      {icon && <Ionicons name={icon} size={13} color={tone === "neutral" ? colors.muted : colors.lime} />}
      <Text style={[s.pillText, tone !== "neutral" && s.pillTextAccent]}>{label}</Text>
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
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      onPress={onPress}
      style={({ pressed }) => [s.chip, active && s.chipActive, pressed && s.pressed]}
    >
      <Text style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Stat({
  label,
  value,
  emphasis = false,
}: {
  label: string;
  value: string | number;
  emphasis?: boolean;
}) {
  return (
    <View style={[s.stat, emphasis && s.statEmphasis]}>
      <Text style={s.statLabel}>{label.toUpperCase()}</Text>
      <Text style={[s.statValue, emphasis && s.statValueEmphasis]}>{value}</Text>
    </View>
  );
}

export function StatusBanner({
  title,
  message,
  tone = "info",
  action,
}: {
  title: string;
  message: string;
  tone?: "info" | "success" | "warning" | "danger";
  action?: React.ReactNode;
}) {
  const icons = {
    info: "information-circle",
    success: "checkmark-circle",
    warning: "warning",
    danger: "alert-circle",
  } as const;
  return (
    <View style={[s.banner, s[`banner_${tone}`]]}>
      <Ionicons name={icons[tone]} size={22} color={tone === "danger" ? colors.danger : tone === "warning" ? colors.warning : colors.lime} />
      <View style={s.bannerCopy}>
        <Text style={s.bannerTitle}>{title}</Text>
        <Text style={s.bannerMessage}>{message}</Text>
      </View>
      {action}
    </View>
  );
}

export function EmptyState({
  icon = "golf-outline",
  title,
  message,
  action,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}><Ionicons name={icon} size={30} color={colors.lime} /></View>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptyMessage}>{message}</Text>
      {action}
    </View>
  );
}

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.sheetBackdrop} onPress={onClose} />
      <View style={s.sheet}>
        <View style={s.grabber} />
        <View style={s.sheetHeader}>
          <Text style={s.sheetTitle}>{title}</Text>
          <Pressable accessibilityLabel="Close" onPress={onClose} style={s.sheetClose}>
            <Ionicons name="close" size={21} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </Modal>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: string }) {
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
          <Pressable key={option.value} onPress={() => onChange(option.value)} style={[s.segment, active && s.segmentActive]}>
            <Ionicons name={option.icon} size={17} color={active ? colors.night : colors.muted} />
            <Text style={[s.segmentText, active && s.segmentTextActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  avatarRing: { backgroundColor: colors.cardRaised, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line },
  avatar: { alignItems: "center", justifyContent: "center" },
  avatarText: { color: colors.white, fontWeight: "800" },
  button: { minHeight: 48, borderRadius: radius.md, paddingHorizontal: spacing.lg, flexDirection: "row", gap: spacing.sm, alignItems: "center", justifyContent: "center", borderCurve: "continuous" },
  button_sm: { minHeight: 44, paddingHorizontal: spacing.md },
  button_md: { minHeight: 50 },
  button_lg: { minHeight: 56, paddingHorizontal: spacing.xl },
  button_primary: { backgroundColor: colors.lime },
  button_secondary: { backgroundColor: colors.limeSoft, borderWidth: 1, borderColor: colors.forest2 },
  button_ghost: { backgroundColor: "transparent", borderWidth: 1, borderColor: colors.line },
  button_danger: { backgroundColor: colors.danger },
  buttonText: { ...typography.label, fontWeight: "900" },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.45 },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, borderCurve: "continuous", padding: spacing.lg },
  card_default: { boxShadow: shadows.card },
  card_raised: { backgroundColor: colors.cardRaised, boxShadow: shadows.raised },
  card_outline: { backgroundColor: "transparent", boxShadow: "none" },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.lg, flexDirection: "row", alignItems: "center" },
  headerCopy: { flex: 1, gap: spacing.xs },
  eyebrow: { ...typography.caption, fontWeight: "900", color: colors.lime, textTransform: "uppercase", letterSpacing: 1.2 },
  title: { ...typography.display },
  subtitle: { ...typography.caption, maxWidth: 330 },
  pill: { minHeight: 28, paddingHorizontal: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.line, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: spacing.xs },
  pill_neutral: {},
  pill_accent: { backgroundColor: colors.limeSoft, borderColor: colors.forest2 },
  pill_success: { backgroundColor: colors.limeSoft, borderColor: colors.success },
  pill_warning: { backgroundColor: "#332B14", borderColor: "#6B5820" },
  pillText: { ...typography.caption, fontSize: 11 },
  pillTextAccent: { color: colors.lime },
  chip: { minHeight: 44, paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: colors.cardRaised, borderWidth: 1, borderColor: colors.line, justifyContent: "center" },
  chipActive: { backgroundColor: colors.lime, borderColor: colors.lime },
  chipText: { ...typography.label, color: colors.muted },
  chipTextActive: { color: colors.night },
  stat: { flex: 1, minWidth: 76, padding: spacing.md, borderRadius: radius.md, borderCurve: "continuous", backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.line },
  statEmphasis: { backgroundColor: colors.limeSoft, borderColor: colors.forest2 },
  statLabel: { ...typography.caption, fontSize: 10, letterSpacing: 0.8 },
  statValue: { ...typography.heading, marginTop: spacing.xs, fontVariant: ["tabular-nums"] },
  statValueEmphasis: { color: colors.lime, fontSize: 26 },
  banner: { flexDirection: "row", gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, alignItems: "flex-start" },
  banner_info: { backgroundColor: colors.cardRaised, borderColor: colors.line },
  banner_success: { backgroundColor: colors.limeSoft, borderColor: colors.forest2 },
  banner_warning: { backgroundColor: "#2B2514", borderColor: "#5E4D1E" },
  banner_danger: { backgroundColor: "#2D1713", borderColor: "#683126" },
  bannerCopy: { flex: 1, gap: 2 },
  bannerTitle: { ...typography.label },
  bannerMessage: { ...typography.caption },
  empty: { alignItems: "center", padding: spacing.xxl, gap: spacing.sm },
  emptyIcon: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center", marginBottom: spacing.sm },
  emptyTitle: { ...typography.heading, textAlign: "center" },
  emptyMessage: { ...typography.body, color: colors.muted, textAlign: "center" },
  sheetBackdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay },
  sheet: { maxHeight: "84%", marginTop: "auto", backgroundColor: colors.card, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, borderCurve: "continuous", paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, boxShadow: shadows.overlay },
  grabber: { width: 42, height: 5, borderRadius: radius.pill, backgroundColor: colors.line, alignSelf: "center", marginTop: spacing.sm },
  sheetHeader: { minHeight: 62, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sheetTitle: { ...typography.heading },
  sheetClose: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.cardRaised, alignItems: "center", justifyContent: "center" },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  section: { ...typography.heading },
  link: { ...typography.label, color: colors.lime },
  segmented: { flexDirection: "row", backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: spacing.xs, gap: spacing.xs, borderWidth: 1, borderColor: colors.line },
  segment: { flex: 1, minHeight: 44, borderRadius: radius.sm, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  segmentActive: { backgroundColor: colors.lime },
  segmentText: { ...typography.label, color: colors.muted },
  segmentTextActive: { color: colors.night, fontWeight: "900" },
});
