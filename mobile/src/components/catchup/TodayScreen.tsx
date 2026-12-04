import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { palette, radius, spacing, type Tone } from "@/constants/catchup";
import {
  STEP_META,
  STEP_ORDER,
  dailyPlan,
  feasibility,
  formatDate,
  formatHours,
  formatMinutes,
  stepMinutes,
  todayISO,
  todayMinutes,
  weekStats,
  whyThis,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

import { AppButton, Badge, Card, Muted, ProgressBar } from "./ui";

function whyTone(reason: string): Tone {
  switch (reason) {
    case "Current syllabus":
      return "indigo";
    case "High weightage":
      return "violet";
    case "Needs rescue":
      return "rose";
    case "Almost there":
      return "emerald";
    case "High ROI":
      return "amber";
    default:
      return "slate";
  }
}

export function TodayScreen({
  onOpenTab,
}: {
  onOpenTab: (tab: TabKey) => void;
}) {
  const { state, dispatch } = useApp();
  const plan = dailyPlan(state);
  const fit = feasibility(state);
  const week = weekStats(state);
  const spent = todayMinutes(state);
  const budget = state.settings.dailyMinutes;
  const progress = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHead}>
        <Text style={styles.eyebrow}>
          {formatDate(todayISO())} · CATCH-UP MODE
        </Text>
        <Text style={styles.title}>Today&apos;s block</Text>
        <Text style={styles.subtitle}>
          Two chapters, {formatMinutes(budget)}. Finish the block, then stop.
          The rest is tomorrow&apos;s problem.
        </Text>
      </View>

      {!fit.feasible ? (
        <Card style={styles.alert}>
          <View style={styles.alertIcon}>
            <Ionicons name="cut-outline" size={17} color={palette.amber} />
          </View>
          <View style={styles.alertBody}>
            <Text style={styles.alertTitle}>
              Your backlog is {formatHours(fit.gapMinutes)} larger than the time
              left.
            </Text>
            <Text style={styles.alertText}>
              You can&apos;t outrun arithmetic. Cut coverage or drop a few
              chapters before you grind.
            </Text>
            <AppButton
              label="See what to drop"
              icon="arrow-forward"
              size="sm"
              variant="secondary"
              style={{ alignSelf: "flex-start", marginTop: 6 }}
              onPress={() => onOpenTab("review")}
            />
          </View>
        </Card>
      ) : null}

      <Card style={styles.queueCard}>
        <View style={styles.queueHead}>
          <View style={styles.queueHeadLeft}>
            <View style={styles.queueIcon}>
              <Ionicons name="flash" size={16} color={palette.indigo} />
            </View>
            <View>
              <Text style={styles.queueTitle}>Focus queue</Text>
              <Text style={styles.queueMeta}>
                {plan.length === 0
                  ? "Nothing queued"
                  : `${plan.length} chapter${plan.length > 1 ? "s" : ""} · capped by priority`}
              </Text>
            </View>
          </View>
          <Text style={styles.queueSpent}>
            {formatMinutes(spent)} / {formatMinutes(budget)}
          </Text>
        </View>
        <View style={styles.queueProgress}>
          <ProgressBar
            value={progress}
            tone={spent >= budget ? "emerald" : "indigo"}
          />
        </View>

        {plan.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="sparkles" size={22} color={palette.indigo} />
            </View>
            <Text style={styles.emptyTitle}>The queue is clear</Text>
            <Text style={styles.emptyText}>
              Nothing is pending at this coverage. Either you finished, or
              everything left is intentionally dropped.
            </Text>
            <AppButton
              label="Open audit"
              variant="secondary"
              size="sm"
              onPress={() => onOpenTab("audit")}
            />
          </View>
        ) : (
          plan.map((entry, index) => {
            const stepIndex = STEP_ORDER.indexOf(entry.item.recoveryStep);
            const stepInfo = STEP_META[entry.item.recoveryStep];
            return (
              <View
                key={entry.item.id}
                style={[styles.planItem, index > 0 && styles.planItemBorder]}
              >
                <View style={styles.planTop}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.planNameRow}>
                      <Text style={styles.planName}>{entry.chapter.name}</Text>
                      <Text style={styles.planSubject}>
                        {entry.chapter.subject}
                      </Text>
                    </View>
                    <View style={styles.badgeRow}>
                      {whyThis(entry).map((reason) => (
                        <Badge key={reason} tone={whyTone(reason)}>
                          {reason}
                        </Badge>
                      ))}
                    </View>
                  </View>
                  <View style={styles.minuteChip}>
                    <Ionicons name="time-outline" size={11} color={palette.muted} />
                    <Text style={styles.minuteChipText}>
                      {formatMinutes(stepMinutes(entry.item))}
                    </Text>
                  </View>
                </View>

                <View style={styles.ladder}>
                  {STEP_ORDER.map((step, stepIdx) => {
                    const complete = stepIdx < stepIndex;
                    const active = stepIdx === stepIndex;
                    return (
                      <View key={step} style={styles.ladderItem}>
                        <View
                          style={[
                            styles.ladderDot,
                            complete && styles.ladderDotComplete,
                            active && styles.ladderDotActive,
                          ]}
                        >
                          {complete ? (
                            <Ionicons name="checkmark" size={11} color="#ffffff" />
                          ) : (
                            <Text
                              style={[
                                styles.ladderDotText,
                                active && { color: palette.indigoDark },
                              ]}
                            >
                              {stepIdx + 1}
                            </Text>
                          )}
                        </View>
                        <Text
                          style={[
                            styles.ladderLabel,
                            complete && { color: palette.emerald },
                            active && styles.ladderLabelActive,
                          ]}
                        >
                          {STEP_META[step].short}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.nextBox}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nextLabel}>Next: {stepInfo.label}</Text>
                    <Text style={styles.nextBlurb}>
                      {stepInfo.blurb} · step {stepIndex + 1} of 5
                    </Text>
                  </View>
                  <AppButton
                    label={`Mark ${stepInfo.short} done`}
                    icon="checkmark"
                    size="sm"
                    variant="primary"
                    onPress={() =>
                      dispatch({ type: "advance", id: entry.item.id })
                    }
                  />
                </View>
              </View>
            );
          })
        )}
      </Card>

      <Card style={styles.protectCard}>
        <View style={styles.protectIcon}>
          <Ionicons name="shield-checkmark" size={18} color={palette.emerald} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.protectTitle}>
            {state.settings.currentChapterIds.length} chapters protected
          </Text>
          <Text style={styles.protectText}>
            Current syllabus always outranks backlog.
          </Text>
        </View>
        <AppButton
          label="Manage"
          variant="ghost"
          size="sm"
          onPress={() => onOpenTab("audit")}
        />
      </Card>

      <Card style={styles.pad}>
        <View style={styles.cardHead}>
          <View>
            <Text style={styles.cardTitle}>Feasibility</Text>
            <Text style={styles.cardMeta}>Can the backlog fit?</Text>
          </View>
          <Badge tone={fit.feasible ? "emerald" : "amber"}>
            {fit.feasible ? "On track" : "Triage needed"}
          </Badge>
        </View>

        <View style={styles.fitPercentRow}>
          <Text style={styles.fitPercent}>{fit.percent}%</Text>
          <Text style={styles.fitPercentLabel}>
            of the backlog your time can cover
          </Text>
        </View>
        <ProgressBar
          value={fit.percent}
          tone={fit.feasible ? "emerald" : "amber"}
        />

        <View style={styles.statList}>
          <StatRow label="Backlog" value={formatHours(fit.totalMinutes)} />
          <StatRow label="Time left" value={formatHours(fit.availableMinutes)} />
          <StatRow label="Needed / day" value={formatMinutes(fit.perDayNeeded)} />
        </View>

        <View style={styles.noteBox}>
          <Text style={styles.noteText}>
            {fit.feasible
              ? `You have ${formatHours(fit.spareMinutes)} of slack. Protect it — don't refill it with new backlog.`
              : `You're ${formatHours(fit.gapMinutes)} short. Drop coverage before you add hours; sleep is part of the plan.`}
          </Text>
        </View>
        <AppButton
          label="Open weekly reflow"
          variant="secondary"
          size="sm"
          full
          style={{ marginTop: spacing.md }}
          onPress={() => onOpenTab("review")}
        />
      </Card>

      <Card style={styles.pad}>
        <View style={styles.cardHead}>
          <Text style={styles.cardTitle}>Last 7 days</Text>
          <AppButton
            label="Review"
            variant="ghost"
            size="sm"
            onPress={() => onOpenTab("review")}
          />
        </View>
        <View style={styles.weekRow}>
          <View style={[styles.weekTile, { backgroundColor: palette.indigoSoft }]}>
            <Text style={[styles.weekValue, { color: palette.indigoDark }]}>
              {formatHours(week.investedMinutes)}
            </Text>
            <Text style={[styles.weekLabel, { color: palette.indigo }]}>
              INVESTED
            </Text>
          </View>
          <View style={[styles.weekTile, { backgroundColor: palette.emeraldSoft }]}>
            <Text style={[styles.weekValue, { color: palette.emerald }]}>
              {week.retired}
            </Text>
            <Text style={[styles.weekLabel, { color: palette.emerald }]}>
              RETIRED
            </Text>
          </View>
          <View style={[styles.weekTile, { backgroundColor: palette.slateSoft }]}>
            <Text style={[styles.weekValue, { color: palette.inkSoft }]}>
              {week.dropped}
            </Text>
            <Text style={[styles.weekLabel, { color: palette.muted }]}>
              DROPPED
            </Text>
          </View>
        </View>
        <Muted style={{ marginTop: spacing.md }}>
          Progress is hours retired and hours deliberately dropped — not
          chapters still sitting there.
        </Muted>
      </Card>
    </ScrollView>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  pageHead: { gap: 3 },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: palette.indigo,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: -0.5,
    color: palette.ink,
  },
  subtitle: { fontSize: 13, lineHeight: 19, color: palette.muted },
  alert: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
    borderColor: palette.amberLine,
    backgroundColor: palette.amberSoft,
  },
  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: "#fef3c7",
    alignItems: "center",
    justifyContent: "center",
  },
  alertBody: { flex: 1, gap: 2 },
  alertTitle: { fontSize: 13, fontWeight: "700", color: "#92400e" },
  alertText: { fontSize: 11, lineHeight: 16, color: "#a16207" },
  queueCard: { overflow: "hidden" },
  queueHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  queueHeadLeft: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  queueIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: palette.indigoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  queueTitle: { fontSize: 14, fontWeight: "700", color: palette.ink },
  queueMeta: { fontSize: 10, color: palette.mutedSoft, marginTop: 1 },
  queueSpent: { fontSize: 11, fontWeight: "600", color: palette.muted },
  queueProgress: { paddingHorizontal: spacing.lg },
  planItem: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  planItemBorder: { borderTopWidth: 1, borderTopColor: palette.lineSoft },
  planTop: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  planNameRow: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 6,
  },
  planName: { fontSize: 14, fontWeight: "700", color: palette.ink },
  planSubject: { fontSize: 10, color: palette.mutedSoft },
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 5 },
  minuteChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: radius.sm,
    backgroundColor: palette.slateSoft,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  minuteChipText: { fontSize: 10, fontWeight: "600", color: palette.muted },
  ladder: {
    flexDirection: "row",
    marginTop: spacing.md,
    gap: 2,
  },
  ladderItem: { flex: 1, alignItems: "center", gap: 3 },
  ladderDot: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  ladderDotActive: {
    borderColor: palette.indigo,
    backgroundColor: palette.indigoSoft,
  },
  ladderDotComplete: {
    borderColor: palette.emerald,
    backgroundColor: palette.emerald,
  },
  ladderDotText: { fontSize: 9, fontWeight: "700", color: palette.mutedSoft },
  ladderLabel: { fontSize: 8, color: palette.mutedSoft, textAlign: "center" },
  ladderLabelActive: { color: palette.indigoDark, fontWeight: "700" },
  nextBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.md,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSoft,
    padding: spacing.md,
  },
  nextLabel: { fontSize: 11, fontWeight: "600", color: palette.inkSoft },
  nextBlurb: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  empty: { alignItems: "center", padding: spacing.xl, gap: spacing.sm },
  emptyIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: palette.indigoSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { fontSize: 14, fontWeight: "700", color: palette.ink },
  emptyText: {
    fontSize: 12,
    lineHeight: 17,
    color: palette.muted,
    textAlign: "center",
  },
  protectCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
  },
  protectIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: palette.emeraldSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  protectTitle: { fontSize: 13, fontWeight: "700", color: palette.ink },
  protectText: { fontSize: 10, color: palette.mutedSoft, marginTop: 1 },
  pad: { padding: spacing.lg },
  cardHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardTitle: { fontSize: 14, fontWeight: "700", color: palette.ink },
  cardMeta: { fontSize: 10, color: palette.mutedSoft, marginTop: 1 },
  fitPercentRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  fitPercent: {
    fontSize: 30,
    fontWeight: "700",
    color: palette.ink,
    letterSpacing: -1,
  },
  fitPercentLabel: { flex: 1, fontSize: 10, lineHeight: 14, color: palette.mutedSoft },
  statList: { marginTop: spacing.md, gap: 6 },
  statRow: { flexDirection: "row", justifyContent: "space-between" },
  statLabel: { fontSize: 11, color: palette.mutedSoft },
  statValue: { fontSize: 11, fontWeight: "600", color: palette.inkSoft },
  noteBox: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSoft,
    padding: spacing.md,
  },
  noteText: { fontSize: 11, lineHeight: 16, color: palette.muted },
  weekRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.md },
  weekTile: { flex: 1, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: "center" },
  weekValue: { fontSize: 18, fontWeight: "700" },
  weekLabel: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 2,
  },
});
