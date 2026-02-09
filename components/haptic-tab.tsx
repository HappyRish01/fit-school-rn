import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';
import { Animated, StyleSheet } from 'react-native';
import { useEffect, useRef } from 'react';

export function HapticTab(props: BottomTabBarButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (props.accessibilityState?.selected) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        friction: 3,
      }).start();
    } else {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 3,
      }).start();
    }
  }, [props.accessibilityState?.selected]);

  return (
    <Animated.View style={{ flex: 1, transform: [{ scale: scaleAnim }] }}>
      <PlatformPressable
        {...props}
        style={[
          props.style,
          props.accessibilityState?.selected && styles.activeTab,
        ]}
        onPressIn={(ev) => {
          Animated.sequence([
            Animated.timing(scaleAnim, {
              toValue: 0.9,
              duration: 100,
              useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
              toValue: 1,
              friction: 3,
              useNativeDriver: true,
            }),
          ]).start();

          if (process.env.EXPO_OS === 'ios') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }
          props.onPressIn?.(ev);
        }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  activeTab: {
    transform: [{ scale: 1.05 }],
  },
});
