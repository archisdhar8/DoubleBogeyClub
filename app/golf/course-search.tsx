import Ionicons from "@expo/vector-icons/Ionicons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React, { useDeferredValue, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, EmptyState, Pill, StatusBanner } from "../../src/components/ui";
import { searchCourses } from "../../src/features/golf/course-provider";
import { CourseSummary } from "../../src/features/golf/types";
import { colors, radius, spacing, typography } from "../../src/theme";

export default function CourseSearch() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const courses = useQuery({
    queryKey: ["course-search", deferredQuery.trim().toLowerCase()],
    queryFn: ({ signal }) => searchCourses(deferredQuery, signal),
  });

  function select(course: CourseSummary) {
    router.push({
      pathname: "/golf/setup",
      params: {
        id: course.id,
        name: course.name,
        city: course.city,
        state: course.state,
        lat: String(course.center.latitude),
        lng: String(course.center.longitude),
        par: String(course.par),
        holes: String(course.holes),
        type: course.type ?? "",
        demo: course.id === "dbc-demo-course" ? "1" : "0",
      },
    });
  }

  return (
    <View style={s.screen}>
      <View style={[s.header, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={() => router.back()} style={s.back}><Ionicons name="chevron-back" size={22} color={colors.ink} /></Pressable>
        <View style={s.titleCopy}>
          <Text style={s.eyebrow}>GOLF GPS</Text>
          <Text style={s.title}>Find a course</Text>
        </View>
      </View>
      <View style={s.searchWrap}>
        <Ionicons name="search" size={20} color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          autoFocus={false}
          autoCapitalize="words"
          returnKeyType="search"
          placeholder="Course name or city"
          placeholderTextColor={colors.muted}
          style={s.search}
        />
        {courses.isFetching ? <ActivityIndicator color={colors.lime} /> : null}
      </View>
      <ScrollView contentContainerStyle={s.results} keyboardShouldPersistTaps="handled">
        {!query ? (
          <StatusBanner title="Start with the interactive demo" message="Test every map, yardage, scoring, and shot-tracking control before heading to a course." tone="success" />
        ) : null}
        {courses.error ? (
          <StatusBanner title="Course search unavailable" message="Check your connection. Previously downloaded courses still work offline." tone="warning" />
        ) : null}
        {courses.data?.map((course) => (
          <Pressable key={course.id} onPress={() => select(course)}>
            <Card style={s.course}>
              <View style={s.courseIcon}><Ionicons name={course.id === "dbc-demo-course" ? "flask" : "golf"} size={23} color={colors.lime} /></View>
              <View style={s.courseCopy}>
                <Text style={s.courseName}>{course.name}</Text>
                <Text style={s.courseMeta}>{course.city}{course.state ? `, ${course.state}` : ""} · {course.holes} holes · Par {course.par}</Text>
                <View style={s.pills}>
                  <Pill label={course.id === "dbc-demo-course" ? "GPS READY" : "CHECK GPS DATA"} tone={course.geometryReady ? "success" : "neutral"} />
                  {course.type ? <Pill label={course.type.toUpperCase()} /> : null}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.muted} />
            </Card>
          </Pressable>
        ))}
        {!courses.isLoading && !courses.error && courses.data?.length === 0 ? (
          <EmptyState title="No courses found" message="Try a shorter course name or search by city." icon="search-outline" />
        ) : null}
        <Text style={s.attribution}>Course catalog © OpenGolfAPI and OpenStreetMap contributors · ODbL 1.0</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.canvas },
  header: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  back: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  titleCopy: { flex: 1 },
  eyebrow: { ...typography.caption, color: colors.lime, fontWeight: "900", letterSpacing: 1.2 },
  title: { ...typography.title },
  searchWrap: { minHeight: 54, marginHorizontal: spacing.lg, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, paddingHorizontal: spacing.lg, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  search: { flex: 1, color: colors.ink, fontSize: 16 },
  results: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
  course: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  courseIcon: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.limeSoft, alignItems: "center", justifyContent: "center" },
  courseCopy: { flex: 1, gap: spacing.xs },
  courseName: { ...typography.heading, fontSize: 17 },
  courseMeta: { ...typography.caption },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.xs },
  attribution: { ...typography.caption, textAlign: "center", marginTop: spacing.lg },
});
