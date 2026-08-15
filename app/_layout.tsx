import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider, useApp } from "../src/context/AppContext";
import { colors } from "../src/theme";
function Navigator() {
  const { onboardingDone } = useApp();
  const router = useRouter();
  useEffect(() => {
    if (onboardingDone === false) router.replace("/onboarding");
  }, [onboardingDone, router]);
  if (onboardingDone === null)
    return (
      <View style={s.loading}>
        <ActivityIndicator color={colors.forest} />
      </View>
    );
  return (
    <>
      <StatusBar style="dark" />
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
      </Stack>
    </>
  );
}
export default function Layout() {
  return (
    <SafeAreaProvider>
      <View style={s.webShell}>
        <AppProvider>
          <Navigator />
        </AppProvider>
      </View>
    </SafeAreaProvider>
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
