import React, { useMemo, useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { CustomColorPicker } from "../components/CustomColorPicker";
import { hexToHsl } from "../utils/colorMath";

export default function ColorPickerModal() {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const { initialHex } = useLocalSearchParams<{ initialHex?: string }>();

  const [containerWidth, setContainerWidth] = useState(0);
  const parsed = useMemo(() => hexToHsl(initialHex), [initialHex]);
  const [pickedHex, setPickedHex] = useState(initialHex ?? "#7C3AED");

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && w !== containerWidth) setContainerWidth(w);
  };

  const handleDone = () => {
    router.dismissTo({
      pathname: "/",
      params: { selectedHex: pickedHex },
    });
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#F8F9FA" },
      ]}
    >
      {/* Header Bar */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.iconBtn,
            { backgroundColor: isDark ? "#262626" : "#E5E5E5" },
          ]}
        >
          <SymbolView
            name="xmark"
            size={14}
            weight="bold"
            tintColor={isDark ? "#FFF" : "#000"}
          />
        </Pressable>

        <Text style={[styles.title, { color: isDark ? "#FFF" : "#111" }]}>
          Custom Color
        </Text>

        <Pressable
          onPress={handleDone}
          style={[styles.iconBtn, { backgroundColor: "#7C3AED" }]}
        >
          <SymbolView
            name="checkmark"
            size={14}
            weight="bold"
            tintColor="#FFF"
          />
        </Pressable>
      </View>

      {/* Fixed-Height Picker Stage */}
      <View style={styles.stage}>
        <CustomColorPicker
          initialHue={parsed.h}
          initialLightness={parsed.l}
          containerWidth={containerWidth}
          onCommitHex={setPickedHex}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  stage: {
    height: 96,
    justifyContent: "center",
    marginTop: 8,
  },
});