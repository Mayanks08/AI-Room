
import { navigationTheme } from "@/lib/theme";

import { ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Uniwind } from "uniwind";
import "../global.css";

const BACKGROUND = "#101010";

SplashScreen.preventAutoHideAsync();
Uniwind.setTheme("dark");

export const unstable_settings = {
  anchor: "(app)",
};

export default function RootLayout() {
  // const initialized = useAuthStore((state) => state.initialized);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(BACKGROUND);
  }, []);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  // useEffect(() => {
  //   return initAuth();
  // }, []);

  // useEffect(() => {
  //   if (initialized) {
  //     SplashScreen.hideAsync();
  //   }
  // }, [initialized]);

  // if (!initialized) {
  //   return null;
  // }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: BACKGROUND }}>
    <ThemeProvider value={navigationTheme}>
     
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: BACKGROUND },
        }}
      >
        <Stack.Screen name="(app)" />
        <Stack.Screen name="(auth)" />
      </Stack>
      
    </ThemeProvider>
    </GestureHandlerRootView>
  );
}