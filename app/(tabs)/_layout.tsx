import { Tabs } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { FitSchoolColors } from "@/constants/colors";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Icon wrapper component for better styling
const TabIcon = ({
  color,
  focused,
  name,
  size = 24,
}: {
  color: string;
  focused: boolean;
  name: string;
  size?: number;
}) => {
  return (
    <View
      style={[
        styles.iconWrapper,
        focused && styles.iconWrapperActive,
        { backgroundColor: focused ? `${color}15` : "transparent" },
      ]}
    >
      <IconSymbol size={size} name={name} color={color} />
    </View>
  );
};

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: FitSchoolColors.primary,
        tabBarInactiveTintColor: FitSchoolColors.textSecondary,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIconStyle: styles.tabBarIcon,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} name="house.fill" />
          ),
        }}
      />
      <Tabs.Screen
        name="classes"
        options={{
          title: "Classes",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} name="person.2.fill" />
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: "Test",
          tabBarIcon: ({ color, focused }) => (
            <View style={styles.centerTabContainer}>
              <View
                style={[styles.centerTab, focused && styles.centerTabActive]}
              >
                <IconSymbol size={30} name="stopwatch.fill" color="#FFFFFF" />
              </View>
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          title: "Inventory",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon color={color} focused={focused} name="bag.fill" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              color={color}
              focused={focused}
              name="person.circle.fill"
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: FitSchoolColors.surface,
    borderTopWidth: 0,
    height: 75,
    paddingBottom: 10,
    paddingTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.2,
    marginTop: 4,
  },
  tabBarIcon: {
    marginBottom: 0,
  },
  tabBarItem: {
    paddingVertical: 8,
    gap: 4,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  iconWrapperActive: {
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  centerTabContainer: {
    position: "absolute",
    top: -25,
    alignItems: "center",
    justifyContent: "center",
  },
  centerTab: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 5,
    borderColor: FitSchoolColors.surface,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 16,
  },
  centerTabActive: {
    backgroundColor: FitSchoolColors.action,
    shadowColor: FitSchoolColors.action,
    shadowOpacity: 0.5,
    shadowRadius: 28,
    transform: [{ scale: 1.1 }],
    borderWidth: 6,
  },
});
