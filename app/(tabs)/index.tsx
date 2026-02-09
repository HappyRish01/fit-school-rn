import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    Animated,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View
} from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { FitSchoolColors } from "@/constants/colors";

export default function HomeScreen() {
  const router = useRouter();
  const [syncStatus, setSyncStatus] = useState<
    "synced" | "pending" | "syncing"
  >("synced");
  const testReportsScale = useRef(new Animated.Value(1)).current;
  const runTestScale = useRef(new Animated.Value(1)).current;
  const talentHuntScale = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Continuous pulse animation for icon containers
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // Dynamic greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const handleTestReports = useCallback(() => {
    Vibration.vibrate(50);
    // Scale animation
    Animated.sequence([
      Animated.timing(testReportsScale, {
        toValue: 0.96,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(testReportsScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push("/test-reports");
    });
  }, [router, testReportsScale]);

  const handleTalentHunt = useCallback(() => {
    Vibration.vibrate(50);
    Animated.sequence([
      Animated.timing(talentHuntScale, {
        toValue: 0.96,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(talentHuntScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push("/sports-talent-hunt");
    });
  }, [router, talentHuntScale]);

  const handleRunTest = useCallback(() => {
    Vibration.vibrate(50);
    // Scale animation
    Animated.sequence([
      Animated.timing(runTestScale, {
        toValue: 0.96,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(runTestScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.push("/(tabs)/workouts");
    });
  }, [router, runTestScale]);

  const handleSyncComplete = useCallback(() => {
    setSyncStatus("synced");
    Vibration.vibrate([0, 50, 100, 50]); // Success pattern
  }, []);

  return (
    <View style={styles.container}>
      {/* Dynamic Header with Sync Pill */}
      <View style={styles.header}>
        <View style={styles.headerIconContainer}>
          <IconSymbol name="house.fill" size={28} color="#FFFFFF" />
        </View>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>{getGreeting()}, Coach Rish</Text>
          <Text style={styles.coachName}>Fit School</Text>
        </View>
        <View style={styles.syncPill}>
          <View style={styles.syncDot} />
          <Text style={styles.syncText}>Cloud Active</Text>
        </View>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Split-Hero: Two Massive Vertical Cards */}
        <Animated.View style={[styles.heroSection, { opacity: fadeAnim }]}>
          <Animated.View
            style={{ flex: 1, transform: [{ scale: testReportsScale }] }}
          >
            <TouchableOpacity
              style={[styles.heroCard, styles.heroCardEmerald]}
              onPress={handleTestReports}
              activeOpacity={0.85}
            >
              <View style={styles.gradientOverlay} />
              <View style={styles.heroContent}>
                <Animated.View
                  style={[
                    styles.iconPulseContainer,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                >
                  <View style={styles.iconPulseOuter} />
                  <View style={styles.iconPulse}>
                    <IconSymbol
                      name="doc.text.fill"
                      size={48}
                      color="#FFFFFF"
                    />
                  </View>
                </Animated.View>
                <Text style={styles.heroCardTitle}>TEST{"\n"}REPORTS</Text>
                <Text style={styles.heroCardSubtitle}>
                  📊 Excel Generation
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View
            style={{ flex: 1, transform: [{ scale: runTestScale }] }}
          >
            <TouchableOpacity
              style={[styles.heroCard, styles.heroCardBlue]}
              onPress={handleRunTest}
              activeOpacity={0.85}
            >
              <View style={styles.gradientOverlay} />
              <View style={styles.heroContent}>
                <Animated.View
                  style={[
                    styles.iconPulseContainer,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                >
                  <View style={styles.iconPulseOuter} />
                  <View style={styles.iconPulse}>
                    <IconSymbol name="speedometer" size={48} color="#FFFFFF" />
                  </View>
                </Animated.View>
                <Text style={styles.heroCardTitle}>RUN FITNESS{"\n"}TEST</Text>
                <Text style={styles.heroCardSubtitle}>⚡ Assess & Record</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>

        {/* 2x2 Grid: Quick Actions with Status Badges */}
        <View style={styles.gridSection}>
          <TouchableOpacity 
            style={styles.gridCard} 
            activeOpacity={0.7}
            onPress={() => router.push("/equipment-tracking")}
          >
            <View style={[styles.gridIconWrapper, { backgroundColor: '#E6EFFF' }]}>
              <View style={styles.gridIconContainer}>
                <IconSymbol
                  name="bag.circle.fill"
                  size={40}
                  color={FitSchoolColors.primary}
                />
              </View>
            </View>
            <View style={styles.gridCardContent}>
              <Text style={styles.gridCardTitle}>Sports Store</Text>
              <Text style={styles.gridCardSubtitle}>Equipment tracking</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.gridCard, styles.medicalCard]} 
            activeOpacity={0.7}
            onPress={() => router.push("/injury-log")}
          >
            <View style={[styles.gridIconWrapper, { backgroundColor: '#FFE6E6' }]}>
              <View style={styles.gridIconContainer}>
                <IconSymbol
                  name="heart.text.square.fill"
                  size={40}
                  color={FitSchoolColors.medical}
                />
                <View style={styles.badgeDanger}>
                  <Text style={styles.badgeText}>!</Text>
                </View>
              </View>
            </View>
            <View style={styles.gridCardContent}>
              <Text style={styles.gridCardTitle}>Injury Log</Text>
              <Text style={styles.gridCardSubtitle}>Medical records</Text>
            </View>
          </TouchableOpacity>

          <Animated.View style={{ transform: [{ scale: talentHuntScale }] }}>
            <TouchableOpacity 
              style={[styles.gridCard, styles.talentHuntCard]} 
              activeOpacity={0.7}
              onPress={handleTalentHunt}
            >
              <View style={[styles.gridIconWrapper, { backgroundColor: '#FFF8E1' }]}>
                <View style={styles.gridIconContainer}>
                  <IconSymbol
                    name="star.fill"
                    size={40}
                    color={FitSchoolColors.gold}
                  />
                  <View style={styles.badgeGold}>
                    <Text style={styles.badgeTextGold}>NEW</Text>
                  </View>
                </View>
              </View>
              <View style={styles.gridCardContent}>
                <Text style={styles.gridCardTitle}>Talent Hunt</Text>
                <Text style={styles.gridCardSubtitle}>Scout athletes</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={styles.gridCard}
            activeOpacity={0.7}
            onPress={handleSyncComplete}
          >
            <View style={[styles.gridIconWrapper, { backgroundColor: '#E6EFFF' }]}>
              <View style={styles.gridIconContainer}>
                <IconSymbol
                  name="bubble.left.and.bubble.right.fill"
                  size={40}
                  color={FitSchoolColors.primary}
                />
                <View style={styles.badgeSuccess}>
                  <Text style={styles.badgeText}>2</Text>
                </View>
              </View>
            </View>
            <View style={styles.gridCardContent}>
              <Text style={styles.gridCardTitle}>Messages</Text>
              <Text style={styles.gridCardSubtitle}>Chat & alerts</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FitSchoolColors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 24,
    backgroundColor: FitSchoolColors.primary,
    borderBottomWidth: 0,
    gap: 16,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 1)",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  headerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "rgba(0, 0, 0, 0.2)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.75)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  coachName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  syncPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "rgba(0, 0, 0, 0.15)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  syncDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#00E676",
    shadowColor: "#00E676",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  syncText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  heroSection: {
    flexDirection: "row",
    padding: 20,
    paddingTop: 24,
    gap: 16,
    height: 340,
  },
  heroCard: {
    flex: 1,
    borderRadius: 32,
    overflow: "hidden",
    borderWidth: 0,
    minHeight: 64,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 16,
  },
  heroCardEmerald: {
    backgroundColor: "#10B981",
  },
  heroCardBlue: {
    backgroundColor: FitSchoolColors.primary,
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  heroContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
  },
  iconPulseContainer: {
    position: "relative",
    width: 104,
    height: 104,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  iconPulseOuter: {
    position: "absolute",
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  iconPulse: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
    shadowColor: "#FFFFFF",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
  },
  heroCardTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 32,
    letterSpacing: -0.5,
    textShadowColor: "rgba(0, 0, 0, 0.25)",
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 6,
  },
  heroCardSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.95)",
    marginTop: 8,
    textAlign: "center",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  gridSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 20,
    paddingTop: 8,
    paddingBottom: 200,
    gap: 16,
  },
  gridCard: {
    width: "calc(50% - 8px)",
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 28,
    borderWidth: 0,
    padding: 22,
    paddingTop: 26,
    paddingBottom: 26,
    justifyContent: "space-between",
    alignItems: "stretch",
    minHeight: 190,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  medicalCard: {
    backgroundColor: "#FFF5F5",
  },
  talentHuntCard: {
    backgroundColor: FitSchoolColors.goldLight,
    shadowColor: FitSchoolColors.gold,
    shadowOpacity: 0.2,
  },
  gridIconWrapper: {
    width: 76,
    height: 76,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  gridIconContainer: {
    position: "relative",
  },
  gridCardContent: {
    gap: 4,
  },
  badgeDanger: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: FitSchoolColors.error,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: FitSchoolColors.error,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  badgeSuccess: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: FitSchoolColors.success,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: FitSchoolColors.success,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  badgeGold: {
    position: "absolute",
    top: -10,
    right: -10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.gold,
    borderWidth: 3,
    borderColor: FitSchoolColors.background,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  badgeTextGold: {
    fontSize: 9,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.2,
  },
  gridCardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    textAlign: "left",
    letterSpacing: -0.4,
    lineHeight: 24,
  },
  gridCardSubtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
    textAlign: "left",
    marginTop: 6,
    opacity: 0.75,
    letterSpacing: 0.1,
  },
});
