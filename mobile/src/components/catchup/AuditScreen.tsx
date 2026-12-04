import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import { getChapter, subjectsForExam } from "@/lib/chapters";
import {
  COVERAGE_META,
  PRIORITY_META,
  STAGE_META,
  effectiveMinutes,
  feasibility,
  formatHours,
  formatMinutes,
  isArchived,
  isCurrent,
} from "@/lib/logic";
import { useApp } from "@/lib/store";
import type {
  BacklogItem,
  BacklogStage,
  Coverage,
  Priority,
  Subject,
  TabKey,
} from "@/lib/types";

import { DropSheet } from "./DropSheet";
import {
  AppButton,
  Badge,
  Card,
  Chip,
  Label,
  WeightMeter,
} from "./ui";

type SubjectFilter = "all" | Subject;
type StageFilter = "all" | BacklogStage;

const stageOrder: BacklogStage[] = [
  "untouched",
  "theory_done",
  "practice_pending",
  "forgotten",
];
const priorityOrder: Priority[] = ["high", "medium", "low"];
const coverageOrder: Coverage[] = ["full", "key_parts", "minimum"];

export function AuditScreen({
  onOpenTab,
}: {
  onOpenTab: (tab: TabKey) => void;
}) {
  const { state, dispatch } = useApp();
  const [subject, setSubject] = useState<SubjectFilter>("all");
  const [stage, setStage] = useState<StageFilter>("all");
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const subjects = useMemo(
    () => subjectsForExam(state.settings.examType),
    [state.settings.examType],
  );

  const alive = state.items.filter((item) => !isArchived(item));
  const done = state.items.filter((item) => item.status === "done").length;
  const dropped = state.items.filter((item) => item.status === "dropped").length;
  const backlogMinutes = alive.reduce(
    (sum, item) => sum + effectiveMinutes(item),
    0,
  );
  const fit = feasibility(state);

  const visible = state.items.filter((item) => {
    const chapter = getChapter(item.chapterId);
    if (!chapter) return false;
    if (subject !== "all" && chapter.subject !== subject) return false;
    if (stage !== "all" && item.stage !== stage) return false;
    if (!showArchived && isArchived(item)) return false;
    if (query && !chapter.name.toLowerCase().includes(query.toLowerCase())) {
      return false;
    }
    return true;
  });

  const confirmDrop = (reason: string) => {
    if (!dropTarget) return;
    dispatch({ type: "drop", id: dropTarget.id, reason });
    setDropTarget(null);
    setExpanded(null);
  };

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.pageHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>AUDIT · STEP 1</Text>
            <Text style={styles.title}>Triage the backlog</Text>
            <Text style={styles.subtitle}>
              Mark what&apos;s actually left, protect the current syllabus, and
              cut coverage where it&apos;s safe.
            </Text>
          </View>
          <AppButton
            label="Daily block"
            icon="arrow-forward"
            variant="primary"
            size="sm"
            onPress={() => onOpenTab("today")}
          />
        </View>

        <Card style={styles.statsCard}>
          <View style={styles.statsGrid}>
            <Stat
              label="In backlog"
              value={`${alive.length}`}
              unit="chapters"
              note={`${formatHours(backlogMinutes)} at current coverage`}
            />
            <Stat
              label="Protected"
              value={`${state.settings.currentChapterIds.length}`}
              unit="current"
              note="Ranked first every day"
            />
            <Stat
              label="Feasibility"
              value={`${fit.percent}%`}
              note={
                fit.feasible
                  ? "Fits in your time"
                  : `${formatHours(fit.gapMinutes)} over budget`
              }
            />
            <Stat
              label="Decisions"
              value={`${done + dropped}`}
              note={`${done} retired · ${dropped} dropped`}
            />
          </View>
        </Card>

        <Card style={styles.filtersCard}>
          <View style={styles.subjectRow}>
            <Chip
              label={`All ${state.items.length}`}
              active={subject === "all"}
              tone="slate"
              onPress={() => setSubject("all")}
            />
            {subjects.map((name) => {
              const count = state.items.filter(
                (item) => getChapter(item.chapterId)?.subject === name,
              ).length;
              return (
                <Chip
                  key={name}
                  label={`${name} ${count}`}
                  active={subject === name}
                  tone="slate"
                  onPress={() => setSubject(name)}
                />
              );
            })}
          </View>

          <View style={styles.searchRow}>
            <Ionicons name="search" size={15} color={palette.mutedSoft} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search chapters"
              placeholderTextColor={palette.mutedSoft}
              style={styles.searchInput}
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery("")} hitSlop={8}>
                <Ionicons name="close-circle" size={16} color={palette.mutedSoft} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stageRow}
          >
            <Chip
              label="All stages"
              active={stage === "all"}
              tone="slate"
              small
              onPress={() => setStage("all")}
            />
            {stageOrder.map((value) => (
              <Chip
                key={value}
                label={STAGE_META[value].label}
                active={stage === value}
                tone="slate"
                small
                onPress={() => setStage(value)}
              />
            ))}
          </ScrollView>

          <Pressable
            onPress={() => setShowArchived((value) => !value)}
            style={styles.archiveToggle}
          >
            <View style={[styles.checkbox, showArchived && styles.checkboxOn]}>
              {showArchived ? (
                <Ionicons name="checkmark" size={11} color="#ffffff" />
              ) : null}
            </View>
            <Text style={styles.archiveText}>Show archived</Text>
            <Text style={styles.visibleCount}>
              {visible.length} shown
            </Text>
          </Pressable>
        </Card>

        {visible.length === 0 ? (
          <Card style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="list" size={22} color={palette.indigo} />
            </View>
            <Text style={styles.emptyTitle}>No chapters match</Text>
            <Text style={styles.emptyText}>
              Try a different subject, stage or search. Archived chapters are
              hidden by default.
            </Text>
            <AppButton
              label="Show everything"
              variant="secondary"
              size="sm"
              onPress={() => {
                setSubject("all");
                setStage("all");
                setQuery("");
                setShowArchived(true);
              }}
            />
          </Card>
        ) : (
          <View style={styles.rows}>
            {visible.map((item) => {
              const chapter = getChapter(item.chapterId);
              if (!chapter) return null;
              return (
                <AuditRow
                  key={item.id}
                  item={item}
                  chapterName={chapter.name}
                  subject={chapter.subject}
                  weightage={chapter.weightage}
                  trap={chapter.trap}
                  current={isCurrent(state, item.chapterId)}
                  archived={isArchived(item)}
                  expanded={expanded === item.id}
                  onToggle={() =>
                    setExpanded((prev) => (prev === item.id ? null : item.id))
                  }
                  onPatch={(patch) =>
                    dispatch({ type: "updateItem", id: item.id, patch })
                  }
                  onToggleCurrent={() =>
                    dispatch({
                      type: "toggleCurrent",
                      chapterId: item.chapterId,
                    })
                  }
                  onDrop={() =>
                    setDropTarget({ id: item.id, name: chapter.name })
                  }
                />
              );
            })}
          </View>
        )}

        <Card style={styles.footerCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.footerTitle}>Audit is a one-time cost.</Text>
            <Text style={styles.footerText}>
              Revisit it weekly, not nightly. Coverage changes the hours, not
              just the label.
            </Text>
          </View>
          <AppButton
            label="Check feasibility"
            variant="ghost"
            size="sm"
            onPress={() => onOpenTab("review")}
          />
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

function Stat({
  label,
  value,
  unit,
  note,
}: {
  label: string;
  value: string;
  unit?: string;
  note: string;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statValueRow}>
        <Text style={styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
      <Text style={styles.statNote}>{note}</Text>
    </View>
  );
}

function AuditRow({
  item,
  chapterName,
  subject,
  weightage,
  trap,
  current,
  archived,
  expanded,
  onToggle,
  onPatch,
  onToggleCurrent,
  onDrop,
}: {
  item: BacklogItem;
  chapterName: string;
  subject: Subject;
  weightage: number;
  trap: boolean;
  current: boolean;
  archived: boolean;
  expanded: boolean;
  onToggle: () => void;
  onPatch: (patch: Partial<BacklogItem>) => void;
  onToggleCurrent: () => void;
  onDrop: () => void;
}) {
  if (archived) {
    return (
      <Card style={styles.archivedRow}>
        <View
          style={[
            styles.archiveMark,
            item.status === "done"
              ? { backgroundColor: palette.emeraldSoft, borderColor: palette.emeraldLine }
              : {},
          ]}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: "700",
              color:
                item.status === "done" ? palette.emerald : palette.mutedSoft,
            }}
          >
            {item.status === "done" ? "✓" : "–"}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.archivedName}>{chapterName}</Text>
          {item.status === "dropped" && item.droppedReason ? (
            <Text style={styles.archivedReason}>{item.droppedReason}</Text>
          ) : null}
        </View>
        <Badge tone={item.status === "done" ? "emerald" : "slate"}>
          {item.status === "done" ? "Retired" : "Dropped"}
        </Badge>
      </Card>
    );
  }

  return (
    <Card style={[styles.rowCard, expanded && styles.rowCardExpanded]}>
      <Pressable onPress={onToggle} style={styles.rowPress}>
        <View style={{ flex: 1 }}>
          <View style={styles.nameRow}>
            <Text style={styles.rowName}>{chapterName}</Text>
            <WeightMeter value={weightage} />
            {trap ? <Badge tone="amber">High ROI</Badge> : null}
            {current ? (
              <Badge tone="indigo" icon="pin">
                Protected
              </Badge>
            ) : null}
          </View>
          <Text style={styles.rowMeta}>
            {subject} · {formatMinutes(item.estimatedMinutes)} full ·{' '}
            {formatMinutes(effectiveMinutes(item))} at{" "}
            {COVERAGE_META[item.coverage].short.toLowerCase()} coverage
          </Text>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={16}
          color={palette.mutedSoft}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.editor}>
          <View style={styles.editGroup}>
            <Label>Stage</Label>
            <View style={styles.chipWrap}>
              {stageOrder.map((value) => (
                <Chip
                  key={value}
                  label={STAGE_META[value].short}
                  active={item.stage === value}
                  tone="slate"
                  small
                  onPress={() => onPatch({ stage: value })}
                />
              ))}
            </View>
          </View>

          <View style={styles.editGroup}>
            <Label>Priority</Label>
            <View style={styles.chipWrap}>
              {priorityOrder.map((value) => (
                <Chip
                  key={value}
                  label={PRIORITY_META[value].short}
                  active={item.priority === value}
                  tone="slate"
                  small
                  onPress={() => onPatch({ priority: value })}
                />
              ))}
            </View>
          </View>

          <View style={styles.editGroup}>
            <Label>Coverage</Label>
            <View style={styles.chipWrap}>
              {coverageOrder.map((value) => (
                <Chip
                  key={value}
                  label={COVERAGE_META[value].short}
                  active={
                    (item.coverage === "drop" ? "full" : item.coverage) === value
                  }
                  tone="slate"
                  small
                  onPress={() => onPatch({ coverage: value })}
                />
              ))}
            </View>
          </View>

          <View style={styles.editGroup}>
            <Label>Estimate</Label>
            <View style={styles.stepper}>
              <Pressable
                onPress={() =>
                  onPatch({
                    estimatedMinutes: Math.max(15, item.estimatedMinutes - 15),
                  })
                }
                style={styles.stepperButton}
                hitSlop={6}
              >
                <Ionicons name="remove" size={16} color={palette.inkSoft} />
              </Pressable>
              <Text style={styles.stepperValue}>
                {formatMinutes(item.estimatedMinutes)}
              </Text>
              <Pressable
                onPress={() =>
                  onPatch({ estimatedMinutes: item.estimatedMinutes + 15 })
                }
                style={styles.stepperButton}
                hitSlop={6}
              >
                <Ionicons name="add" size={16} color={palette.inkSoft} />
              </Pressable>
            </View>
          </View>

          <View style={styles.rowActions}>
            <AppButton
              label={current ? "Release" : "Protect"}
              icon={current ? "pin-outline" : "pin"}
              variant={current ? "ghost" : "secondary"}
              size="sm"
              onPress={onToggleCurrent}
            />
            <AppButton
              label="Drop"
              icon="trash-outline"
              variant="danger"
              size="sm"
              onPress={onDrop}
            />
          </View>
        </View>
      ) : null}
    </Card>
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
  statsCard: { overflow: "hidden" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap" },
  stat: {
    width: "50%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderColor: palette.lineSoft,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: palette.mutedSoft,
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 2,
  },
  statValue: { fontSize: 20, fontWeight: "700", color: palette.ink },
  statUnit: { fontSize: 10, color: palette.mutedSoft },
  statNote: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  filtersCard: { padding: spacing.md, gap: spacing.md },
  subjectRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    paddingHorizontal: spacing.md,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13, color: palette.ink, paddingVertical: 0 },
  stageRow: { gap: 6, paddingRight: spacing.md },
  archiveToggle: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: palette.indigo, borderColor: palette.indigo },
  archiveText: { fontSize: 12, color: palette.muted },
  visibleCount: { marginLeft: "auto", fontSize: 10, color: palette.mutedSoft },
  rows: { gap: spacing.sm },
  rowCard: { overflow: "hidden" },
  rowCardExpanded: { borderColor: palette.indigoLine },
  rowPress: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
  },
  rowName: { fontSize: 13, fontWeight: "700", color: palette.ink },
  rowMeta: { fontSize: 10, color: palette.mutedSoft, marginTop: 3 },
  editor: {
    borderTopWidth: 1,
    borderTopColor: palette.lineSoft,
    backgroundColor: palette.surfaceSoft,
    padding: spacing.md,
    gap: spacing.md,
  },
  editGroup: { gap: 5 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  stepper: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperValue: {
    minWidth: 64,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: palette.inkSoft,
  },
  rowActions: { flexDirection: "row", gap: spacing.sm },
  archivedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: palette.surfaceSoft,
  },
  archiveMark: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.slateSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  archivedName: {
    fontSize: 13,
    color: palette.muted,
    textDecorationLine: "line-through",
  },
  archivedReason: { fontSize: 9, color: palette.mutedSoft, marginTop: 1 },
  emptyCard: { alignItems: "center", padding: spacing.xl, gap: spacing.sm },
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
  footerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: palette.surfaceSoft,
  },
  footerTitle: { fontSize: 12, fontWeight: "700", color: palette.inkSoft },
  footerText: { fontSize: 10, lineHeight: 15, color: palette.muted, marginTop: 1 },
});
