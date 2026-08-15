import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useApp } from "../src/context/AppContext";
import { AuthProvider, useAuth } from "../src/context/auth-context";
import { GolfProvider } from "../src/features/golf/golf-context";
import { QueryProvider } from "../src/lib/query-provider";
import { colors } from "../src/theme";
function Navigator() {
  const { onboardingDone } = useApp();
  const { configured, loading: authLoading, session } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  useEffect(() => {
    if (authLoading) return;
    const onSignIn = segments[0] === "sign-in";
    if (configured && !session && !onSignIn) router.replace("/sign-in");
    else if ((!configured || session) && onSignIn) router.replace("/");
    else if ((!configured || session) && onboardingDone === false && segments[0] !== "onboarding") router.replace("/onboarding");
  }, [authLoading, configured, onboardingDone, router, segments, session]);
  if (onboardingDone === null || authLoading)
    return (
      <View style={s.loading}>
        <ActivityIndicator color={colors.forest} />
      </View>
    );
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="round/[id]" options={{ presentation: "card" }} />
        <Stack.Screen name="club/[id]" />
        <Stack.Screen name="recap" options={{ presentation: "modal" }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="sign-in" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
export default function Layout() {
  return (
    <QueryProvider>
      <SafeAreaProvider>
        <View style={s.webShell}>
          <AuthProvider>
            <AppProvider>
              <GolfProvider>
                <Navigator />
              </GolfProvider>
            </AppProvider>
          </AuthProvider>
        </View>
      </SafeAreaProvider>
    </QueryProvider>
  );
}
const s = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.canvas,
  },
  webShell: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 480 : undefined,
    alignSelf: "center",
    backgroundColor: colors.canvas,
    ...Platform.select({
      web: { boxShadow: "0 0 44px rgba(18,60,44,.12)" },
      default: {},
    }),
  },
});
