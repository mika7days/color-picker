import React, { useMemo } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  AnimatedProps,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

interface HorizontalSpectrumSliderProps {
  width: number;
  colors: readonly [string, string, ...string[]];
  progressSV: SharedValue<number>;
  thumbAnimatedColorStyle: AnimatedProps<ViewProps>["style"];
  onDragEnd?: () => void;
  onThrottledChange?: () => void;
  children?: React.ReactNode;
}

export function HorizontalSpectrumSlider({
  width,
  colors,
  progressSV,
  thumbAnimatedColorStyle,
  onDragEnd,
  onThrottledChange,
  children,
}: HorizontalSpectrumSliderProps) {
  const thumbSize = 22;
  const maxOffset = Math.max(0, width - thumbSize);
  const lastSyncTime = useSharedValue(0);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .activeOffsetX([-2, 2])
        .onBegin((e) => {
          "worklet";
          const clamped = width > 0 ? Math.max(0, Math.min(1, e.x / width)) : 0;
          progressSV.value = clamped;
          lastSyncTime.value = Date.now();
          if (onThrottledChange) {
            scheduleOnRN(onThrottledChange);
          }
        })
        .onUpdate((e) => {
          "worklet";
          const clamped = width > 0 ? Math.max(0, Math.min(1, e.x / width)) : 0;
          progressSV.value = clamped;

          if (onThrottledChange) {
            const now = Date.now();
            if (now - lastSyncTime.value >= 80) {
              lastSyncTime.value = now;
              scheduleOnRN(onThrottledChange);
            }
          }
        })
        .onFinalize(() => {
          "worklet";
          if (onDragEnd) {
            scheduleOnRN(onDragEnd);
          }
        }),
    [width, progressSV, lastSyncTime, onThrottledChange, onDragEnd]
  );

  const thumbPositionStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: Math.max(
          0,
          Math.min(maxOffset, progressSV.value * maxOffset)
        ),
      },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.touchArea, { width }]}>
        <View style={styles.track}>
          <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
          {children}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumb,
            { width: thumbSize, height: thumbSize },
            thumbPositionStyle,
            thumbAnimatedColorStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    height: 24,
    justifyContent: "center",
  },
  track: {
    width: "100%",
    height: 20,
    borderRadius: 999,
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(128,128,128,0.35)",
  },
  thumb: {
    position: "absolute",
    left: 0,
    borderRadius: 999,
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
});