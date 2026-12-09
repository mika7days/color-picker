import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View, useColorScheme } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { SymbolView } from "expo-symbols";
import { RAINBOW_COLORS } from "../utils/colorMath";

export default function HomeScreen() {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const { selectedHex } = useLocalSearchParams<{ selectedHex?: string }>();

  const [activeColor, setActiveColor] = useState("#7C3AED");

  useEffect(() => {
    if (typeof selectedHex === "string" && selectedHex.startsWith("#")) {
      setActiveColor(selectedHex);
    }
  }, [selectedHex]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#0B0B0F" : "#F4F5F8" },
      ]}
    >
      {/* Live Preview Card */}
      <View style={[styles.previewCard, { backgroundColor: activeColor }]}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>LIVE THEME PREVIEW</Text>
        </View>

        <View>
          <Text style={styles.hexHeading}>{activeColor}</Text>
          <Text style={styles.subText}>
            120fps UI-thread Reanimated worklet color & lightness picker
          </Text>
        </View>
      </View>

      {/* Context Explanation */}
      <View
        style={[
          styles.infoBox,
          { backgroundColor: isDark ? "#16161D" : "#FFFFFF" },
        ]}
      >
        <Text style={[styles.infoTitle, { color: isDark ? "#FFF" : "#111" }]}>
          How it works
        </Text>
        <Text
          style={[styles.infoBody, { color: isDark ? "#A1A1AA" : "#52525B" }]}
        >
          Both sliders run entirely on the UI thread via Reanimated SharedValues
          and worklet HSL-to-Hex math, avoiding JS bridge lag and lift-off
          slippage.
        </Text>
      </View>

      {/* Trigger Button */}
      <Pressable
        onPress={() =>
          router.push({
            pathname: "/color-picker-modal",
            params: { initialHex: activeColor },
          })
        }
        style={({ pressed }) => [
          styles.triggerBtn,
          {
            backgroundColor: isDark ? "#1F1F28" : "#FFFFFF",
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <View style={styles.rainbowCircle}>
          <LinearGradient
            colors={RAINBOW_COLORS}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <SymbolView
            name="eyedropper"
            size={18}
            weight="semibold"
            tintColor="#FFF"
          />
        </View>

        <Text
          style={[styles.triggerLabel, { color: isDark ? "#FFF" : "#111" }]}
        >
          Customize Theme Color
        </Text>

        <SymbolView
          name="chevron.right"
          size={14}
          weight="semibold"
          tintColor="#8E8E93"
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: "center",
    gap: 16,
  },
  previewCard: {
    height: 220,
    borderRadius: 28,
    padding: 22,
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 6,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(0,0,0,0.28)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  hexHeading: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: 0.5,
    fontVariant: ["tabular-nums"],
  },
  subText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  infoBox: {
    borderRadius: 20,
    padding: 16,
    gap: 6,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  infoBody: {
    fontSize: 13,
    lineHeight: 19,
  },
  triggerBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 20,
    gap: 12,
  },
  rainbowCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  triggerLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
});