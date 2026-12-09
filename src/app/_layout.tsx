import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="color-picker-modal"
          options={{
            presentation: "formSheet",
            sheetAllowedDetents: [0.24],
            sheetGrabberVisible: true,
            headerShown: false,
          }}
        />
      </Stack>
    </GestureHandlerRootView>
  );
}