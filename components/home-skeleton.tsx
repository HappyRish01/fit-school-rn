import { FitSchoolColors } from "@/constants/colors";
import React, { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    StyleSheet,
    View,
    ViewStyle,
} from "react-native";

const { width } = Dimensions.get("window");
const gridCardWidth = (width - 48) / 2; // padding 16 on each side + gap 16

export function HomeSkeletonLoader() {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnimation, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    shimmer.start();

    return () => shimmer.stop();
  }, [shimmerAnimation]);

  const opacity = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.container}>
      {/* Hero Section Skeleton */}
      <View style={styles.heroSection}>
        <Animated.View style={[styles.heroCard as ViewStyle, { opacity }]} />
        <Animated.View style={[styles.heroCard as ViewStyle, { opacity }]} />
      </View>

      {/* Grid Section Skeleton */}
      <View style={styles.gridSection}>
        <Animated.View style={[styles.gridCard as ViewStyle, { opacity }]} />
        <Animated.View style={[styles.gridCard as ViewStyle, { opacity }]} />
        <Animated.View style={[styles.gridCard as ViewStyle, { opacity }]} />
        <Animated.View style={[styles.gridCard as ViewStyle, { opacity }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroSection: {
    flexDirection: "row",
    padding: 16,
    gap: 16,
    height: 320,
  },
  heroCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: "#E2E8F0",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  gridSection: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 16,
  },
  gridCard: {
    width: gridCardWidth,
    aspectRatio: 1,
    backgroundColor: "#E2E8F0",
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
});
