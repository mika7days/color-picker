import React, { useCallback, useMemo, useRef } from "react";
import {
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

  const parsed = useMemo(() => hexToHsl(initialHex), [initialHex]);
  const pickedHexRef = useRef(initialHex ?? "#7C3AED");

  const handleCommitHex = useCallback((hex: string) => {
    pickedHexRef.current = hex;
  }, []);

  const handleDone = () => {
    router.dismissTo({
      pathname: "/",
      params: { selectedHex: pickedHexRef.current },
    });
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#F8F9FA" },
      ]}
    >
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

      <View style={styles.stage}>
        <CustomColorPicker
          key={initialHex ?? "#7C3AED"}
          initialHue={parsed.h}
          initialLightness={parsed.l}
          onCommitHex={handleCommitHex}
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
