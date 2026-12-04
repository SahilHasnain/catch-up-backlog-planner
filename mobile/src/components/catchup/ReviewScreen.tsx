import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import {
  COVERAGE_META,
  PRIORITY_META,
  dropSuggestions,
  effectiveMinutes,
  feasibility,
  formatDate,
  formatHours,
  formatMinutes,
  weekStats,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

import { DropSheet } from "./DropSheet";
import {
  AppButton,
  Badge,
  Card,
  Muted,
  ProgressBar,
} from "./ui";

export function ReviewScreen({
  onOpenTab,
}: {
  onOpenTab: (tab: TabKey) => void;
}) {
  const { state, dispatch } = useApp();
  const week = weekStats(state);
  const fit = feasibility(state);
  const suggestions = dropSuggestions(state);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [retriaged, setRetriaged] = useState(false);

  const maxMinutes = Math.max(1, ...week.days.map((day) => day.minutes));

  const confirmDrop = (reason: string) => {
    if (!dropTarget) return;
    dispatch({ type: "drop", id: dropTarget.id, reason });
    setDropTarget(null);
  };

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>REVIEW · LAST 7 DAYS</Text>
            <Text style={styles.title}>Weekly reflow</Text>
            <Text style={styles.subtitle}>
              Look at decisions, not leftovers. Then reset the plan so next week
              stays small.
            </Text>
          </View>
          <AppButton
            label="Today"
            icon="arrow-forward"
            variant="primary"
            size="sm"
            onPress={() => onOpenTab("today")}
          />
        </View>

        <View style={styles.metricGrid}>
          <Metric
            icon="flame"
            tone="indigo"
            label="7 DAYS"
            value={formatHours(week.investedMinutes)}
            note="Catch-up time invested"
          />
          <Metric
            icon="checkmark-circle"
            tone="emerald"
            label="RETIRED"
            value={`${week.retired}`}
            note={`${formatMinutes(week.retiredMinutes)} cleared`}
          />
          <Metric
            icon="cut"
            tone="slate"
            label="DROPPED"
            value={`${week.dropped}`}
            note={`${formatMinutes(week.droppedMinutes)} released`}
          />
          <Metric
            icon="speedometer"
            tone="violet"
            label={fit.feasible ? "FITS" : "GAP"}
            value={`${fit.percent}%`}
            note="Backlog time can cover"
          />
        </View>

        <Card style={styles.pad}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Daily focus</Text>
              <Text style={styles.cardMeta}>Minutes logged per day</Text>
            </View>
            <Text style={styles.cardAside}>
              {formatHours(week.investedMinutes)} total
            </Text>
          </View>
          <View style={styles.chart}>
            {week.days.map((day, index) => {
              const height =
                day.minutes === 0
                  ? 4
                  : Math.max(8, Math.round((day.minutes / maxMinutes) * 96));
              return (
                <View key={index} style={styles.chartCol}>
                  <Text style={styles.chartValue}>
                    {day.minutes > 0 ? day.minutes : ""}
                  </Text>
                  <View
                    style={[
                      styles.chartBar,
                      {
                        height,
                        backgroundColor: day.isToday
                          ? palette.indigo
                          : "#c7d2fe",
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.chartLabel,
                      day.isToday && { color: palette.indigoDark },
                    ]}
                  >
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>

        <Card style={styles.pad}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Feasibility</Text>
              <Text style={styles.cardMeta}>
                {fit.studyDays} days · {formatMinutes(state.settings.dailyMinutes)}
                /day
              </Text>
            </View>
            <Badge tone={fit.feasible ? "emerald" : "amber"}>
              {fit.feasible ? "fits" : "gap"}
            </Badge>
          </View>

          <View style={styles.fitRow}>
            <Text style={styles.fitPercent}>{fit.percent}%</Text>
            <View style={{ flex: 1 }}>
              <ProgressBar
                value={fit.percent}
                tone={fit.feasible ? "emerald" : "amber"}
                height={10}
              />
            </View>
          </View>

          <View style={styles.statList}>
            <StatRow
              label="Backlog at current coverage"
              value={formatHours(fit.totalMinutes)}
            />
            <StatRow label="Time available" value={formatHours(fit.availableMinutes)} />
            <StatRow
              label="Hours needed per day"
              value={formatMinutes(fit.perDayNeeded)}
            />
          </View>
          <Muted style={{ marginTop: spacing.md }}>
            {fit.feasible
              ? `Plan fits with ${formatHours(fit.spareMinutes)} to spare. Keep the block boring and sustainable.`
              : `You need ${formatHours(fit.gapMinutes)} more than you have. Drop chapters or accept partial coverage.`}
          </Muted>
        </Card>

        <Card style={styles.reflowCard}>
          <View style={styles.reflowHead}>
            <View style={styles.reflowIcon}>
              <Ionicons name="cut" size={16} color={palette.amber} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Reflow: what to release</Text>
              <Text style={styles.cardMeta}>
                Lowest-value chapters first, until the plan fits.
              </Text>
            </View>
          </View>

          {suggestions.gapMinutes === 0 ? (
            <View style={styles.fitNote}>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={palette.emerald}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.fitNoteTitle}>
                  Nothing needs to be dropped right now.
                </Text>
                <Text style={styles.fitNoteText}>
                  Your current coverage still fits the days left. Re-check next
                  week, not tonight.
                </Text>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.gapNote}>
                <Ionicons
                  name="sparkles"
                  size={15}
                  color={palette.amber}
                  style={{ marginTop: 1 }}
                />
                <Text style={styles.gapNoteText}>
                  Dropping these {suggestions.picks.length} chapters frees{" "}
                  <Text style={{ fontWeight: "700" }}>
                    {formatHours(suggestions.coveredMinutes)}
                  </Text>{" "}
                  — enough to close a {formatHours(suggestions.gapMinutes)} gap.
                  Release is reversible.
                </Text>
              </View>
              {suggestions.picks.map((pick) => (
                <View key={pick.item.id} style={styles.pickRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickName}>{pick.chapter.name}</Text>
                    <Text style={styles.pickMeta}>
                      {pick.chapter.subject} ·{" "}
                      {PRIORITY_META[pick.item.priority].label} priority ·{" "}
                      {COVERAGE_META[pick.item.coverage].short} ·{" "}
                      {formatMinutes(effectiveMinutes(pick.item))}
                    </Text>
                  </View>
                  <AppButton
                    label="Drop"
                    variant="danger"
                    size="sm"
                    onPress={() =>
                      setDropTarget({
                        id: pick.item.id,
                        name: pick.chapter.name,
                      })
                    }
                  />
                </View>
              ))}
            </>
          )}
        </Card>

        <Card style={styles.pad}>
          <Text style={styles.cardTitle}>Why chapters were dropped</Text>
          <Text style={styles.cardMeta}>
            Last 7 days. Patterns matter more than counts.
          </Text>
          {week.reasons.length === 0 ? (
            <View style={styles.emptyNote}>
              <Text style={styles.emptyNoteText}>
                No drops this week. Either it fits — or you haven&apos;t decided
                yet.
              </Text>
            </View>
          ) : (
            <View style={styles.reasonList}>
              {week.reasons.map((reason) => (
                <View key={reason.reason}>
                  <View style={styles.reasonHead}>
                    <Text style={styles.reasonText}>{reason.reason}</Text>
                    <Text style={styles.reasonCount}>{reason.count}</Text>
                  </View>
                  <ProgressBar
                    value={(reason.count / Math.max(1, week.dropped)) * 100}
                    tone="slate"
                    height={5}
                  />
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card style={styles.pad}>
          <View style={styles.cardHead}>
            <View>
              <Text style={styles.cardTitle}>Recent decisions</Text>
              <Text style={styles.cardMeta}>Retired and released this week</Text>
            </View>
            <Badge tone="slate">{week.completions.length}</Badge>
          </View>
          {week.completions.length === 0 ? (
            <View style={styles.emptyNote}>
              <Text style={styles.emptyNoteText}>
                No decisions logged yet. Finish a chapter step in today&apos;s
                block to start the record.
              </Text>
            </View>
          ) : (
            <View style={styles.decisionList}>
              {week.completions.slice(0, 6).map((completion) => (
                <View key={completion.id} style={styles.decisionRow}>
                  <View
                    style={[
                      styles.decisionIcon,
                      {
                        backgroundColor:
                          completion.type === "done"
                            ? palette.emeraldSoft
                            : palette.slateSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        completion.type === "done"
                          ? "checkmark-circle"
                          : "cut"
                      }
                      size={14}
                      color={
                        completion.type === "done"
                          ? palette.emerald
                          : palette.muted
                      }
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.decisionName}>
                      {completion.chapterName}
                    </Text>
                    <Text style={styles.decisionMeta}>
                      {completion.type === "done" ? "Retired" : "Dropped"} ·{" "}
                      {formatMinutes(completion.minutes)} ·{" "}
                      {formatDate(completion.date)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card style={styles.retriageCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Weekly re-triage</Text>
            <Text style={styles.retriageText}>
              Once a week, reset priority from weightage, protection and stage.
              This keeps the queue honest without redoing the whole audit.
            </Text>
            {retriaged ? (
              <Text style={styles.retriageDone}>
                Priorities refreshed from weightage + protection + stage.
              </Text>
            ) : null}
          </View>
          <View style={styles.retriageActions}>
            <AppButton
              label="Re-triage"
              icon="refresh"
              variant="secondary"
              size="sm"
              onPress={() => {
                dispatch({ type: "retriage" });
                setRetriaged(true);
              }}
            />
            <AppButton
              label="Audit"
              variant="primary"
              size="sm"
              onPress={() => onOpenTab("audit")}
            />
          </View>
        </Card>
      </ScrollView>

      {dropTarget ? (
        <DropSheet
          chapterName={dropTarget.name}
          onClose={() => setDropTarget(null)}
          onConfirm={confirmDrop}
        />
      ) : null}
    </>
  );
}

function Metric({
  icon,
  tone,
  label,
  value,
  note,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  tone: "indigo" | "emerald" | "slate" | "violet";
  label: string;
  value: string;
  note: string;
}) {
  const maps = {
    indigo: { bg: palette.indigoSoft, fg: palette.indigo },
    emerald: { bg: palette.emeraldSoft, fg: palette.emerald },
    slate: { bg: palette.slateSoft, fg: palette.muted },
    violet: { bg: palette.violetSoft, fg: palette.violet },
  } as const;
  const colors = maps[tone];
  return (
    <Card style={styles.metric}>
      <View style={styles.metricTop}>
        <View style={[styles.metricIcon, { backgroundColor: colors.bg }]}>
          <Ionicons name={icon} size={16} color={colors.fg} />
        </View>
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricNote}>{note}</Text>
    </Card>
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
  pageHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: palette.indigo,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: palette.ink,
  },
  subtitle: { fontSize: 12, lineHeight: 18, color: palette.muted, marginTop: 2 },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  metric: { width: "48.5%", padding: spacing.md },
  metricTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  metricLabel: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.7,
    color: palette.mutedSoft,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "700",
    color: palette.ink,
    marginTop: spacing.sm,
    letterSpacing: -0.5,
  },
  metricNote: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  pad: { padding: spacing.lg },
  cardHead: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  cardTitle: { fontSize: 14, fontWeight: "700", color: palette.ink },
  cardMeta: { fontSize: 10, color: palette.mutedSoft, marginTop: 1 },
  cardAside: { fontSize: 10, fontWeight: "600", color: palette.muted },
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
    height: 140,
    marginTop: spacing.lg,
  },
  chartCol: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  chartValue: { fontSize: 8, color: palette.mutedSoft, marginBottom: 2 },
  chartBar: { width: "100%", maxWidth: 30, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  chartLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: palette.mutedSoft,
    marginTop: 4,
  },
  fitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginTop: spacing.md,
  },
  fitPercent: {
    fontSize: 30,
    fontWeight: "700",
    color: palette.ink,
    letterSpacing: -1,
  },
  statList: { marginTop: spacing.md, gap: 6 },
  statRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  statLabel: { fontSize: 11, color: palette.mutedSoft, flex: 1 },
  statValue: { fontSize: 11, fontWeight: "600", color: palette.inkSoft },
  reflowCard: { padding: spacing.lg, gap: spacing.md },
  reflowHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  reflowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: palette.amberSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  fitNote: {
    flexDirection: "row",
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.emeraldSoft,
    padding: spacing.md,
  },
  fitNoteTitle: { fontSize: 12, fontWeight: "700", color: "#065f46" },
  fitNoteText: { fontSize: 10, lineHeight: 15, color: "#047857", marginTop: 1 },
  gapNote: {
    flexDirection: "row",
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.amberSoft,
    padding: spacing.md,
  },
  gapNoteText: { flex: 1, fontSize: 10, lineHeight: 16, color: "#92400e" },
  pickRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: palette.lineSoft,
  },
  pickName: { fontSize: 12, fontWeight: "600", color: palette.inkSoft },
  pickMeta: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  emptyNote: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSoft,
    padding: spacing.md,
  },
  emptyNoteText: { fontSize: 11, lineHeight: 16, color: palette.mutedSoft },
  reasonList: { marginTop: spacing.md, gap: spacing.md },
  reasonHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  reasonText: { fontSize: 11, color: palette.muted, flex: 1 },
  reasonCount: { fontSize: 11, fontWeight: "600", color: palette.mutedSoft },
  decisionList: { marginTop: spacing.sm },
  decisionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: palette.lineSoft,
  },
  decisionIcon: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  decisionName: { fontSize: 12, fontWeight: "600", color: palette.inkSoft },
  decisionMeta: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  retriageCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  retriageText: {
    fontSize: 10,
    lineHeight: 15,
    color: palette.muted,
    marginTop: 3,
  },
  retriageDone: {
    fontSize: 10,
    fontWeight: "600",
    color: palette.emerald,
    marginTop: 4,
  },
  retriageActions: { gap: spacing.sm },
});
