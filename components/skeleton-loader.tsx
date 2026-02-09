import { FitSchoolColors } from "@/constants/colors";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  style?: any;
}

export function SkeletonLoader({
  width = "100%",
  height = 20,
  borderRadius = 8,
  style,
}: SkeletonLoaderProps) {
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
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
}

interface ClassCardSkeletonProps {
  style?: any;
}

export function ClassCardSkeleton({ style }: ClassCardSkeletonProps) {
  return (
    <View style={[styles.classCard, style]}>
      <View style={styles.classInfo}>
        <SkeletonLoader
          width={50}
          height={50}
          borderRadius={16}
          style={styles.iconSkeleton}
        />
        <View style={styles.textSkeletons}>
          <SkeletonLoader width="60%" height={20} borderRadius={10} />
          <SkeletonLoader
            width="80%"
            height={14}
            borderRadius={7}
            style={styles.metaSkeleton}
          />
          <SkeletonLoader width="40%" height={14} borderRadius={7} />
        </View>
      </View>
      <SkeletonLoader width={44} height={44} borderRadius={16} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: "#E2E8F0",
  },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    minHeight: 64,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  classInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconSkeleton: {
    marginRight: 12,
  },
  textSkeletons: {
    flex: 1,
    gap: 6,
  },
  metaSkeleton: {
    marginTop: 2,
  },
});
