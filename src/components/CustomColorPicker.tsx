import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View, useColorScheme } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { HorizontalSpectrumSlider } from "./HorizontalSpectrumSlider";
import {
  RAINBOW_COLORS,
  hslToHex,
  hslToHexWorklet,
} from "../utils/colorMath";

interface CustomColorPickerProps {
  initialHue: number;
  initialLightness: number;
  containerWidth: number;
  onCommitHex: (hex: string) => void;
}

export function CustomColorPicker({
  initialHue,
  initialLightness,
  containerWidth,
  onCommitHex,
}: CustomColorPickerProps) {
  const isDark = useColorScheme() === "dark";
  const hueProgressSV = useSharedValue(initialHue / 359);
  const toneProgressSV = useSharedValue(
    Math.max(0, Math.min(1, (initialLightness - 15) / 67))
  );

  const [displayHex, setDisplayHex] = useState(() =>
    hslToHex(initialHue, 88, initialLightness)
  );

  useEffect(() => {
    hueProgressSV.value = initialHue / 359;
    toneProgressSV.value = Math.max(
      0,
      Math.min(1, (initialLightness - 15) / 67)
    );
    setDisplayHex(hslToHex(initialHue, 88, initialLightness));
  }, [initialHue, initialLightness, hueProgressSV, toneProgressSV]);

  const syncHexToJS = useCallback(() => {
    const h = Math.round(hueProgressSV.value * 359);
    const l = Math.round(15 + toneProgressSV.value * 67);
    const hex = hslToHex(h, 88, l);
    setDisplayHex(hex);
    onCommitHex(hex);
  }, [hueProgressSV, toneProgressSV, onCommitHex]);

  const swatchAnimatedStyle = useAnimatedStyle(() => {
    const h = Math.round(hueProgressSV.value * 359);
    const l = Math.round(15 + toneProgressSV.value * 67);
    return {
      backgroundColor: hslToHexWorklet(h, 88, l),
    };
  });

  const hueThumbColorStyle = useAnimatedStyle(() => {
    const h = Math.round(hueProgressSV.value * 359);
    return {
      backgroundColor: hslToHexWorklet(h, 88, 50),
    };
  });

  const toneBarBaseStyle = useAnimatedStyle(() => {
    const h = Math.round(hueProgressSV.value * 359);
    return {
      backgroundColor: hslToHexWorklet(h, 88, 50),
    };
  });

  const sliderWidth =
    containerWidth > 0 ? Math.max(180, containerWidth - 110) : 220;

  return (
    <View style={styles.row}>
      <View style={styles.swatchCol}>
        <Animated.View style={[styles.swatch, swatchAnimatedStyle]} />
        <Text
          style={[
            styles.hexLabel,
            { color: isDark ? "#A3A3A3" : "#737373" },
          ]}
        >
          {displayHex}
        </Text>
      </View>

      <View style={styles.slidersCol}>
        {/* Top Slider: Full Hue Spectrum */}
        <HorizontalSpectrumSlider
          width={sliderWidth}
          colors={RAINBOW_COLORS}
          progressSV={hueProgressSV}
          thumbAnimatedColorStyle={hueThumbColorStyle}
          onThrottledChange={syncHexToJS}
          onDragEnd={syncHexToJS}
        />

        {/* Bottom Slider: Shades / Lightness */}
        <HorizontalSpectrumSlider
          width={sliderWidth}
          colors={["rgba(0,0,0,0)", "rgba(0,0,0,0)"]}
          progressSV={toneProgressSV}
          thumbAnimatedColorStyle={swatchAnimatedStyle}
          onThrottledChange={syncHexToJS}
          onDragEnd={syncHexToJS}
        >
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, toneBarBaseStyle]}
          />
          <LinearGradient
            colors={[
              "rgba(0,0,0,0.72)",
              "rgba(0,0,0,0)",
              "rgba(255,255,255,0.68)",
            ]}
            locations={[0, 0.5, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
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
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    fontVariant: ["tabular-nums"],
  },
  slidersCol: {
    height: 56,
    justifyContent: "space-between",
  },
});