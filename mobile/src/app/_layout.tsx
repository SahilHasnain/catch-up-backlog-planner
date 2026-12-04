import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { palette } from "@/constants/catchup";
import { AppProvider } from "@/lib/store";

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
        }}
      />
    </AppProvider>
  );
}
