import React from "react";
import { StyleSheet, TextInput, View, useColorScheme } from "react-native";
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { LinearGradient } from "expo-linear-gradient";
import {
  HorizontalSpectrumSlider,
  SliderHitSlop,
} from "./HorizontalSpectrumSlider";
import {
  DEFAULT_SATURATION,
  HUE_SPECTRUM_COLORS,
  TONE_OVERLAY_COLORS,
  TONE_OVERLAY_LOCATIONS,
  hslToHex,
  hslToHexWorklet,
  lightnessToProgress,
  progressToHueWorklet,
  progressToLightnessWorklet,
} from "../utils/colorMath";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const TOP_SLIDER_HIT_SLOP: SliderHitSlop = {
  top: 12,
  bottom: 4,
  left: 12,
  right: 12,
};

const BOTTOM_SLIDER_HIT_SLOP: SliderHitSlop = {
  top: 4,
  bottom: 12,
  left: 12,
  right: 12,
};

const TONE_GRADIENT_START = { x: 0, y: 0.5 } as const;
const TONE_GRADIENT_END = { x: 1, y: 0.5 } as const;

interface CustomColorPickerProps {
  initialHue: number;
  initialLightness: number;
  onCommitHex: (hex: string) => void;
}

export function CustomColorPicker({
  initialHue,
  initialLightness,
  onCommitHex,
}: CustomColorPickerProps) {
  const isDark = useColorScheme() === "dark";
  const hueProgressSV = useSharedValue(initialHue / 359);
  const toneProgressSV = useSharedValue(lightnessToProgress(initialLightness));

  const initialDisplayHex = hslToHex(
    initialHue,
    DEFAULT_SATURATION,
    initialLightness
  );

  const pureHueHexSV = useDerivedValue(() => {
    const h = progressToHueWorklet(hueProgressSV.get());
    return hslToHexWorklet(h, DEFAULT_SATURATION, 50);
  });

  const selectedHexSV = useDerivedValue(() => {
    const h = progressToHueWorklet(hueProgressSV.get());
    const l = progressToLightnessWorklet(toneProgressSV.get());
    return hslToHexWorklet(h, DEFAULT_SATURATION, l);
  });

  const commitHexWorklet = () => {
    "worklet";
    const h = progressToHueWorklet(hueProgressSV.get());
    const l = progressToLightnessWorklet(toneProgressSV.get());
    scheduleOnRN(onCommitHex, hslToHexWorklet(h, DEFAULT_SATURATION, l));
  };

  const swatchAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: selectedHexSV.get(),
  }));

  const hueColorStyle = useAnimatedStyle(() => ({
    backgroundColor: pureHueHexSV.get(),
  }));

  const hexLabelAnimatedProps = useAnimatedProps(() => {
    const text = selectedHexSV.get();
    return { text, defaultValue: text };
  });

  return (
    <View style={styles.row}>
      <View style={styles.swatchCol}>
        <Animated.View style={[styles.swatch, swatchAnimatedStyle]} />
        <AnimatedTextInput
          editable={false}
          pointerEvents="none"
          caretHidden
          scrollEnabled={false}
          underlineColorAndroid="transparent"
          defaultValue={initialDisplayHex}
          animatedProps={hexLabelAnimatedProps}
          style={[
            styles.hexLabel,
            { color: isDark ? "#A3A3A3" : "#737373" },
          ]}
        />
      </View>

      <View style={styles.slidersCol}>
        <HorizontalSpectrumSlider
          colors={HUE_SPECTRUM_COLORS}
          progressSV={hueProgressSV}
          thumbAnimatedColorStyle={hueColorStyle}
          hitSlop={TOP_SLIDER_HIT_SLOP}
          onCommitWorklet={commitHexWorklet}
        />

        <HorizontalSpectrumSlider
          progressSV={toneProgressSV}
          thumbAnimatedColorStyle={swatchAnimatedStyle}
          hitSlop={BOTTOM_SLIDER_HIT_SLOP}
          onCommitWorklet={commitHexWorklet}
        >
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, hueColorStyle]}
          />
          <LinearGradient
            colors={TONE_OVERLAY_COLORS}
            locations={TONE_OVERLAY_LOCATIONS}
            start={TONE_GRADIENT_START}
            end={TONE_GRADIENT_END}
            style={StyleSheet.absoluteFill}
          />
        </HorizontalSpectrumSlider>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  swatchCol: {
    alignItems: "center",
  },
  swatch: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(128,128,128,0.35)",
  },
  hexLabel: {
    position: "absolute",
    bottom: -20,
    width: 64,
    padding: 0,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    fontVariant: ["tabular-nums"],
  },
  slidersCol: {
    flex: 1,
    height: 56,
    justifyContent: "space-between",
  },
});
