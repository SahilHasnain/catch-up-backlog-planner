import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  AppHeader,
  BottomTabs,
  LoadingScreen,
} from "@/components/catchup/AppChrome";
import { AppButton } from "@/components/catchup/ui";
import { AuditScreen } from "@/components/catchup/AuditScreen";
import { ReviewScreen } from "@/components/catchup/ReviewScreen";
import { SettingsSheet } from "@/components/catchup/SettingsSheet";
import { SetupScreen } from "@/components/catchup/SetupScreen";
import { TodayScreen } from "@/components/catchup/TodayScreen";
import { inDaysISO } from "@/lib/logic";
import { palette, radius, spacing } from "@/constants/catchup";
import { useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

export default function HomeScreen() {
  const { state, hydrated, dispatch } = useApp();
  const [tab, setTab] = useState<TabKey>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmExitSample, setConfirmExitSample] = useState(false);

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

      {state.sampleMode ? (
        <View style={styles.sampleBanner}>
          <View style={styles.sampleCopy}>
            <Text style={styles.sampleTitle}>You’re exploring sample data</Text>
            <Text style={styles.sampleText}>
              {confirmExitSample
                ? "This replaces the demo with a fresh audit. Sample progress will be cleared."
                : "Start your own audit whenever you’re ready."}
            </Text>
          </View>
          {confirmExitSample ? (
            <View style={styles.sampleActions}>
              <AppButton
                label="Keep exploring"
                variant="ghost"
                size="sm"
                onPress={() => setConfirmExitSample(false)}
              />
              <AppButton
                label="Start my audit"
                variant="primary"
                size="sm"
                onPress={() => {
                  dispatch({ type: "exitSample" });
                  setTab("audit");
                  setConfirmExitSample(false);
                }}
              />
            </View>
          ) : (
            <AppButton
              label="Exit sample"
              variant="secondary"
              size="sm"
              onPress={() => setConfirmExitSample(true)}
            />
          )}
        </View>
      ) : null}

      <View style={styles.body}>
        {tab === "today" ? <TodayScreen onOpenTab={setTab} /> : null}
        {tab === "audit" ? <AuditScreen onOpenTab={setTab} /> : null}
        {tab === "review" ? <ReviewScreen onOpenTab={setTab} /> : null}
      </View>

      <SafeAreaView edges={["bottom"]} style={styles.tabSafe}>
        <BottomTabs tab={tab} onChange={setTab} />
      </SafeAreaView>

      {settingsOpen ? (
        <SettingsSheet
          onClose={() => setSettingsOpen(false)}
          onLoadSample={(examType) => {
            dispatch({
              type: "setup",
              settings: {
                examType,
                examDate: inDaysISO(120),
                dailyMinutes: 90,
                setupComplete: true,
                currentChapterIds: [],
              },
              sample: true,
            });
            setTab("today");
            setSettingsOpen(false);
          }}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg },
  sampleBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.indigoLine,
    backgroundColor: palette.indigoSoft,
  },
  sampleCopy: { flex: 1, gap: 2 },
  sampleTitle: { fontSize: 12, fontWeight: "700", color: palette.indigoDark },
  sampleText: { fontSize: 10, lineHeight: 14, color: palette.indigoDark },
  sampleActions: { alignItems: "flex-end", gap: 2 },
  body: { flex: 1 },
  tabSafe: { backgroundColor: palette.bg },
});
