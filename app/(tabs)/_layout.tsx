import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { colors } from "../../src/theme";
const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: "home",
  golf: "golf",
  play: "game-controller",
  discover: "compass",
  clubs: "people",
  profile: "person",
};
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.lime,
        tabBarInactiveTintColor: "#829089",
        tabBarStyle: {
          backgroundColor: colors.night,
          borderTopWidth: 0,
          height: 82,
          paddingTop: 9,
          ...Platform.select({
            web: { boxShadow: "0 -8px 28px rgba(7,26,19,.16)" },
            ios: {
              shadowColor: colors.night,
              shadowOpacity: 0.18,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: -4 },
            },
            android: { elevation: 12 },
            default: {},
          }),
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
          paddingBottom: 10,
        },
        tabBarIcon: ({ color, size, focused }) => (
          <Ionicons
            name={
              focused
                ? icons[String(route.name)]
                : (`${icons[String(route.name)]}-outline` as keyof typeof Ionicons.glyphMap)
            }
            color={color}
            size={route.name === "golf" ? 27 : size}
          />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="golf" options={{ title: "Golf" }} />
      <Tabs.Screen name="play" options={{ title: "Friendly Match", href: null }} />
      <Tabs.Screen name="discover" options={{ title: "Discover" }} />
      <Tabs.Screen name="clubs" options={{ title: "Clubs" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
