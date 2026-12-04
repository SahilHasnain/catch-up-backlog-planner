import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import { daysUntil, formatDate, inDaysISO } from "@/lib/logic";
import { clearState } from "@/lib/storage";
import { useApp } from "@/lib/store";
import type { ExamType } from "@/lib/types";

import { AppButton, Chip, Label, Sheet } from "./ui";

const DAY_PRESETS = [30, 60, 90, 120, 180, 240];
const MINUTE_PRESETS = [45, 60, 75, 90, 120, 150];

export function SettingsSheet({
  onClose,
  onLoadSample,
}: {
  onClose: () => void;
  onLoadSample: (examType: ExamType) => void;
}) {
  const { state, dispatch } = useApp();
  const [examType, setExamType] = useState<ExamType>(state.settings.examType);
  const [examDate, setExamDate] = useState(state.settings.examDate);
  const [dailyMinutes, setDailyMinutes] = useState(state.settings.dailyMinutes);
  const [confirmReset, setConfirmReset] = useState(false);

  const examChanged = examType !== state.settings.examType;

  const save = () => {
    if (examChanged) {
      dispatch({
        type: "setup",
        settings: {
          ...state.settings,
          examType,
          examDate,
          dailyMinutes,
          currentChapterIds: [],
        },
      });
    } else {
      dispatch({
        type: "updateSettings",
        patch: { examDate, dailyMinutes },
      });
    }
    onClose();
  };

  const reset = async () => {
    await clearState();
    dispatch({ type: "reset" });
    onClose();
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title="Settings"
      description="Your plan, your rules. Changes are saved on this device."
      footer={
        <>
          <View style={styles.footerReset}>
            <AppButton
              label="Reset app"
              variant="ghost"
              size="sm"
              onPress={() => setConfirmReset(true)}
            />
          </View>
          <AppButton label="Cancel" variant="ghost" onPress={onClose} />
          <AppButton
            label="Save changes"
            variant="primary"
            onPress={save}
          />
        </>
      }
    >
      <View style={styles.field}>
        <Label>Exam</Label>
        <View style={styles.row}>
          {(["JEE", "NEET"] as const).map((exam) => (
            <Chip
              key={exam}
              label={exam}
              active={examType === exam}
              onPress={() => setExamType(exam)}
            />
          ))}
        </View>
        {examChanged ? (
          <View style={styles.warning}>
            <Ionicons name="warning-outline" size={15} color={palette.amber} />
            <Text style={styles.warningText}>
              Switching exam rebuilds your backlog list. Existing progress on
              this exam type is reset.
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.field}>
        <View style={styles.fieldHead}>
          <Label>Exam date</Label>
          <Text style={styles.hint}>
            {formatDate(examDate, true)} · {daysUntil(examDate)}d
          </Text>
        </View>
        <View style={styles.chips}>
          {DAY_PRESETS.map((preset) => (
            <Chip
              key={preset}
              label={`${Math.round(preset / 30)} mo`}
              active={examDate === inDaysISO(preset)}
              onPress={() => setExamDate(inDaysISO(preset))}
              small
            />
          ))}
        </View>
      </View>

      <View style={styles.field}>
        <View style={styles.fieldHead}>
          <Label>Daily catch-up block</Label>
          <Text style={styles.minutes}>{dailyMinutes} min</Text>
        </View>
        <View style={styles.chips}>
          {MINUTE_PRESETS.map((minutes) => (
            <Chip
              key={minutes}
              label={`${minutes}m`}
              active={dailyMinutes === minutes}
              onPress={() => setDailyMinutes(minutes)}
              small
            />
          ))}
        </View>
      </View>

      {__DEV__ ? (
        <View style={styles.devTools}>
          <View style={styles.devHeading}>
            <Label>Developer · store listing samples</Label>
            <Text style={styles.devBadge}>DEV</Text>
          </View>
          <Text style={styles.devDescription}>
            Load a curated demo plan for screenshots. This replaces the current
            plan on this device.
          </Text>
          <View style={styles.devButtons}>
            <AppButton
              label="Load JEE sample"
              icon="images-outline"
              variant="secondary"
              size="sm"
              onPress={() => onLoadSample("JEE")}
            />
            <AppButton
              label="Load NEET sample"
              icon="images-outline"
              variant="secondary"
              size="sm"
              onPress={() => onLoadSample("NEET")}
            />
          </View>
        </View>
      ) : null}

      {confirmReset ? (
        <View style={styles.resetBox}>
          <Text style={styles.resetTitle}>Reset everything?</Text>
          <Text style={styles.resetBody}>
            This deletes your audit, progress and drops on this device.
          </Text>
          <View style={styles.resetActions}>
            <AppButton
              label="Yes, delete my data"
              variant="danger"
              size="sm"
              onPress={reset}
            />
            <AppButton
              label="Cancel"
              variant="ghost"
              size="sm"
              onPress={() => setConfirmReset(false)}
            />
          </View>
        </View>
      ) : (
        <View style={styles.privacy}>
          <Ionicons name="lock-closed-outline" size={13} color={palette.mutedSoft} />
          <Text style={styles.privacyText}>
            Everything is stored locally. No account needed.
          </Text>
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  fieldHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hint: { fontSize: 11, color: palette.muted },
  minutes: { fontSize: 13, fontWeight: "700", color: palette.indigoDark },
  row: { flexDirection: "row", gap: spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  devTools: {
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.indigoLine,
    backgroundColor: palette.indigoSoft,
    padding: spacing.md,
  },
  devHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  devBadge: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: palette.indigoDark,
  },
  devDescription: { fontSize: 11, lineHeight: 16, color: palette.muted },
  devButtons: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  warning: {
    flexDirection: "row",
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.amberSoft,
    borderWidth: 1,
    borderColor: palette.amberLine,
    padding: spacing.md,
  },
  warningText: { flex: 1, fontSize: 11, lineHeight: 16, color: "#92400e" },
  resetBox: {
    gap: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.roseLine,
    backgroundColor: palette.roseSoft,
    padding: spacing.md,
  },
  resetTitle: { fontSize: 14, fontWeight: "700", color: "#9f1239" },
  resetBody: { fontSize: 11, lineHeight: 16, color: "#be123c" },
  resetActions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  privacy: { flexDirection: "row", alignItems: "center", gap: 6 },
  privacyText: { fontSize: 11, color: palette.mutedSoft },
  footerReset: { flex: 1 },
});
