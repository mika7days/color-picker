import React from "react";
import { LayoutChangeEvent, StyleSheet, View, ViewProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  AnimatedProps,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

const THUMB_SIZE = 22;
const GRADIENT_START = { x: 0, y: 0.5 } as const;
const GRADIENT_END = { x: 1, y: 0.5 } as const;
const PAN_ACTIVE_OFFSET_X: [number, number] = [-4, 4];
const PAN_FAIL_OFFSET_Y: [number, number] = [-10, 10];

export interface SliderHitSlop {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface HorizontalSpectrumSliderProps {
  colors?: readonly [string, string, ...string[]];
  progressSV: SharedValue<number>;
  thumbAnimatedColorStyle: AnimatedProps<ViewProps>["style"];
  hitSlop?: SliderHitSlop;
  onCommitWorklet?: () => void;
  children?: React.ReactNode;
}

export function HorizontalSpectrumSlider({
  colors,
  progressSV,
  thumbAnimatedColorStyle,
  hitSlop,
  onCommitWorklet,
  children,
}: HorizontalSpectrumSliderProps) {
  const trackWidthSV = useSharedValue(0);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const measuredWidth = e.nativeEvent.layout.width;
    if (measuredWidth > 0) {
      trackWidthSV.set(measuredWidth);
    }
  };

  const panGesture = usePanGesture({
    activeOffsetX: PAN_ACTIVE_OFFSET_X,
    failOffsetY: PAN_FAIL_OFFSET_Y,
    hitSlop,
    onActivate(e) {
      "worklet";
      const usable = trackWidthSV.get() - THUMB_SIZE;
      if (usable <= 0) return;
      const clamped = Math.max(0, Math.min(1, (e.x - THUMB_SIZE / 2) / usable));
      progressSV.set(clamped);
    },
    onUpdate(e) {
      "worklet";
      const usable = trackWidthSV.get() - THUMB_SIZE;
      if (usable <= 0) return;
      const clamped = Math.max(0, Math.min(1, (e.x - THUMB_SIZE / 2) / usable));
      progressSV.set(clamped);
    },
    onDeactivate() {
      "worklet";
      onCommitWorklet?.();
    },
  });

  const tapGesture = useTapGesture({
    maxDistance: 10,
    hitSlop,
    onActivate(e) {
      "worklet";
      const usable = trackWidthSV.get() - THUMB_SIZE;
      if (usable <= 0) return;
      const clamped = Math.max(0, Math.min(1, (e.x - THUMB_SIZE / 2) / usable));
      progressSV.set(clamped);
      onCommitWorklet?.();
    },
  });

  const gesture = useCompetingGestures(panGesture, tapGesture);

  const thumbPositionStyle = useAnimatedStyle(() => {
    const maxOffset = Math.max(0, trackWidthSV.get() - THUMB_SIZE);
    return {
      transform: [
        {
          translateX: Math.max(
            0,
            Math.min(maxOffset, progressSV.get() * maxOffset)
          ),
        },
      ],
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <View onLayout={handleTrackLayout} style={styles.touchArea}>
        <View style={styles.track}>
          {colors ? (
            <LinearGradient
              colors={colors}
              start={GRADIENT_START}
              end={GRADIENT_END}
              style={StyleSheet.absoluteFill}
            />
          ) : null}
          {children}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[styles.thumb, thumbPositionStyle, thumbAnimatedColorStyle]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    width: "100%",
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
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 999,
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2,
  },
});
