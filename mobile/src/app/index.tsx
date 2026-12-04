import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AppHeader,
  BottomTabs,
  LoadingScreen,
} from "@/components/catchup/AppChrome";
import { AuditScreen } from "@/components/catchup/AuditScreen";
import { ReviewScreen } from "@/components/catchup/ReviewScreen";
import { SettingsSheet } from "@/components/catchup/SettingsSheet";
import { SetupScreen } from "@/components/catchup/SetupScreen";
import { TodayScreen } from "@/components/catchup/TodayScreen";
import { palette } from "@/constants/catchup";
import { useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

export default function HomeScreen() {
  const { state, hydrated } = useApp();
  const [tab, setTab] = useState<TabKey>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);

  if (!hydrated) {
    return (
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <LoadingScreen />
      </SafeAreaView>
    );
  }

  if (!state.settings.setupComplete) {
    return (
      <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
        <SetupScreen onComplete={setTab} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={["top"]}>
      <AppHeader onOpenSettings={() => setSettingsOpen(true)} />

      <View style={styles.body}>
        {tab === "today" ? <TodayScreen onOpenTab={setTab} /> : null}
        {tab === "audit" ? <AuditScreen onOpenTab={setTab} /> : null}
        {tab === "review" ? <ReviewScreen onOpenTab={setTab} /> : null}
      </View>

      <SafeAreaView edges={["bottom"]} style={styles.tabSafe}>
        <BottomTabs tab={tab} onChange={setTab} />
      </SafeAreaView>

      {settingsOpen ? (
        <SettingsSheet onClose={() => setSettingsOpen(false)} />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  body: { flex: 1 },
  tabSafe: { backgroundColor: palette.bg },
});
