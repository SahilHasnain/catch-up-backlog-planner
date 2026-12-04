import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import { chaptersForExam } from "@/lib/chapters";
import { formatDate, inDaysISO } from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { ExamType, Settings, TabKey } from "@/lib/types";

import { AppButton, Badge, Card, Chip, Label } from "./ui";

const DAY_PRESETS = [30, 60, 90, 120, 180, 240];
const MINUTE_PRESETS = [45, 60, 75, 90, 120, 150];

const principles = [
  {
    title: "Audit once, honestly",
    body: "Stage every chapter by what is actually left — not how you feel about it.",
  },
  {
    title: "Two chapters a day",
    body: "A small block you will actually do beats a 14-hour plan you will abandon.",
  },
  {
    title: "Drop on purpose",
    body: "A dropped chapter is a decision. It shrinks the mountain without guilt.",
  },
];

export function SetupScreen({
  onComplete,
}: {
  onComplete: (tab: TabKey) => void;
}) {
  const { dispatch } = useApp();
  const [examType, setExamType] = useState<ExamType>("JEE");
  const [days, setDays] = useState(120);
  const [dailyMinutes, setDailyMinutes] = useState(90);

  const chapters = useMemo(() => chaptersForExam(examType), [examType]);
  const totalHours = Math.round(
    chapters.reduce((sum, chapter) => sum + chapter.estimatedMinutes, 0) / 60,
  );
  const examDate = inDaysISO(days);

  const start = (sample: boolean) => {
    const settings: Settings = {
      examType,
      examDate: inDaysISO(days),
      dailyMinutes,
      setupComplete: true,
      currentChapterIds: [],
    };
    dispatch({ type: "setup", settings, sample });
    onComplete(sample ? "today" : "audit");
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Ionicons name="funnel" size={18} color="#ffffff" />
        </View>
        <View>
          <Text style={styles.brandName}>Catch-Up</Text>
          <Text style={styles.brandTag}>BACKLOG TRIAGE</Text>
        </View>
      </View>

      <View style={styles.hero}>
        <Badge tone="indigo" icon="sparkles">
          Catch-Up Mode
        </Badge>
        <Text style={styles.heroTitle}>You&apos;re not behind.</Text>
        <Text style={styles.heroTitle}>You&apos;re untriaged.</Text>
        <Text style={styles.heroBody}>
          Catch-Up turns an impossible backlog into a small, honest daily block —
          then protects the chapters your exam actually rewards.
        </Text>
      </View>

      <View style={styles.principles}>
        {principles.map((principle, index) => (
          <View key={principle.title} style={styles.principle}>
            <View style={styles.stepDot}>
              <Text style={styles.stepDotText}>{index + 1}</Text>
            </View>
            <View style={styles.principleText}>
              <Text style={styles.principleTitle}>{principle.title}</Text>
              <Text style={styles.principleBody}>{principle.body}</Text>
            </View>
          </View>
        ))}
      </View>

      <Card style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>Build your catch-up plan</Text>
          <Text style={styles.formSubtitle}>
            Three answers. You can change them later.
          </Text>
        </View>

        <View style={styles.formBody}>
          <View style={styles.field}>
            <Label>Which exam?</Label>
            <View style={styles.examRow}>
              {(["JEE", "NEET"] as const).map((exam) => {
                const selected = examType === exam;
                return (
                  <Pressable
                    key={exam}
                    onPress={() => setExamType(exam)}
                    style={[
                      styles.examCard,
                      selected && styles.examCardSelected,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.examName}>{exam}</Text>
                      <Text style={styles.examMeta}>
                        {exam === "JEE" ? "PCM · Engineering" : "PCB · Medical"}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.radio,
                        selected && styles.radioSelected,
                      ]}
                    >
                      {selected ? (
                        <Ionicons name="checkmark" size={12} color="#ffffff" />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <View style={styles.fieldHead}>
              <Label>Exam date</Label>
              <Text style={styles.fieldHint}>Drives your feasibility math</Text>
            </View>
            <View style={styles.chipRow}>
              {DAY_PRESETS.map((preset) => (
                <Chip
                  key={preset}
                  label={preset >= 30 ? `${Math.round(preset / 30)} mo` : `${preset} d`}
                  active={days === preset}
                  onPress={() => setDays(preset)}
                  small
                />
              ))}
            </View>
            <View style={styles.datePreview}>
              <Ionicons name="calendar-outline" size={15} color={palette.indigo} />
              <Text style={styles.dateText}>
                {formatDate(examDate, true)} · {days} days away
              </Text>
            </View>
          </View>

          <View style={styles.field}>
            <View style={styles.fieldHead}>
              <Label>Daily catch-up block</Label>
              <Text style={styles.minutesValue}>{dailyMinutes} min</Text>
            </View>
            <View style={styles.chipRow}>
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
            <Text style={styles.helper}>
              Keep this honest. Catch-up sits on top of your current syllabus, so
              smaller is usually more sustainable.
            </Text>
          </View>

          <View style={styles.actions}>
            <AppButton
              label="Start triage"
              icon="arrow-forward"
              variant="primary"
              size="lg"
              full
              onPress={() => start(false)}
            />
            <AppButton
              label="Explore with sample data first"
              variant="ghost"
              full
              onPress={() => start(true)}
            />
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="layers-outline" size={14} color={palette.mutedSoft} />
              <Text style={styles.metaText}>
                {chapters.length} chapters · ~{totalHours}h raw backlog
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="phone-portrait-outline" size={14} color={palette.mutedSoft} />
              <Text style={styles.metaText}>Data stays on this device</Text>
            </View>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
    gap: spacing.xxl,
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: palette.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { fontSize: 14, fontWeight: "700", color: palette.ink },
  brandTag: {
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.4,
    color: palette.mutedSoft,
  },
  hero: { gap: spacing.sm },
  heroTitle: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: palette.ink,
  },
  heroBody: {
    marginTop: spacing.xs,
    fontSize: 14,
    lineHeight: 21,
    color: palette.muted,
  },
  principles: { gap: spacing.md },
  principle: { flexDirection: "row", gap: spacing.md },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: palette.indigoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  stepDotText: { fontSize: 11, fontWeight: "700", color: palette.indigo },
  principleText: { flex: 1, gap: 2 },
  principleTitle: { fontSize: 13, fontWeight: "700", color: palette.inkSoft },
  principleBody: { fontSize: 12, lineHeight: 17, color: palette.muted },
  formCard: { overflow: "hidden" },
  formHeader: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: palette.lineSoft,
    backgroundColor: palette.indigoSoft,
  },
  formTitle: { fontSize: 17, fontWeight: "700", color: palette.ink },
  formSubtitle: { marginTop: 3, fontSize: 12, color: palette.muted },
  formBody: { padding: spacing.xl, gap: spacing.xl },
  field: { gap: spacing.sm },
  fieldHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fieldHint: { fontSize: 10, color: palette.mutedSoft },
  examRow: { flexDirection: "row", gap: spacing.sm },
  examCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  examCardSelected: {
    borderColor: palette.indigo,
    backgroundColor: palette.indigoSoft,
  },
  examName: { fontSize: 14, fontWeight: "700", color: palette.ink },
  examMeta: { fontSize: 10, color: palette.muted, marginTop: 2 },
  radio: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    backgroundColor: palette.indigo,
    borderColor: palette.indigo,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  datePreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.indigoSoft,
  },
  dateText: { fontSize: 12, fontWeight: "600", color: palette.indigoDark },
  minutesValue: { fontSize: 14, fontWeight: "700", color: palette.indigoDark },
  helper: { fontSize: 11, lineHeight: 16, color: palette.mutedSoft },
  actions: { gap: spacing.sm },
  metaRow: { gap: spacing.xs },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { fontSize: 11, color: palette.mutedSoft },
});
