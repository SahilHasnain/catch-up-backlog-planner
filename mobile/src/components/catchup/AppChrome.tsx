import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import { daysUntil, formatDate } from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

const tabs: {
  key: TabKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  activeIcon: React.ComponentProps<typeof Ionicons>["name"];
}[] = [
  { key: "today", label: "Today", icon: "flash-outline", activeIcon: "flash" },
  { key: "audit", label: "Audit", icon: "list-outline", activeIcon: "list" },
  {
    key: "review",
    label: "Review",
    icon: "bar-chart-outline",
    activeIcon: "bar-chart",
  },
];

export function AppHeader({
  onOpenSettings,
}: {
  onOpenSettings: () => void;
}) {
  const { state } = useApp();
  const days = daysUntil(state.settings.examDate);

  return (
    <View style={styles.header}>
      <View style={styles.brand}>
        <View style={styles.brandMark}>
          <Ionicons name="funnel" size={16} color="#ffffff" />
        </View>
        <View>
          <Text style={styles.brandName}>Catch-Up</Text>
          <Text style={styles.brandTag}>BACKLOG TRIAGE</Text>
        </View>
      </View>

      <View style={styles.headerRight}>
        <View style={styles.examPill}>
          <View style={styles.examDot} />
          <Text style={styles.examPillText}>
            {state.settings.examType} · {formatDate(state.settings.examDate)}
          </Text>
        </View>
        <View style={styles.daysPill}>
          <Ionicons name="time-outline" size={12} color="#ffffff" />
          <Text style={styles.daysText}>{days}d</Text>
        </View>
        <Pressable
          onPress={onOpenSettings}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          style={({ pressed }) => [styles.gear, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="settings-outline" size={20} color={palette.muted} />
        </Pressable>
      </View>
    </View>
  );
}

export function BottomTabs({
  tab,
  onChange,
}: {
  tab: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  return (
    <View style={styles.tabBar}>
      {tabs.map((entry) => {
        const active = tab === entry.key;
        return (
          <Pressable
            key={entry.key}
            onPress={() => onChange(entry.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.tab,
              active && styles.tabActive,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons
              name={active ? entry.activeIcon : entry.icon}
              size={19}
              color={active ? palette.indigoDark : palette.mutedSoft}
            />
            <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
              {entry.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <View style={styles.loadingMark}>
        <Ionicons name="funnel" size={22} color="#ffffff" />
      </View>
      <Text style={styles.loadingText}>Loading your catch-up plan…</Text>
      <ActivityIndicator color={palette.indigo} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.lineSoft,
    backgroundColor: palette.surface,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: palette.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: { fontSize: 13, fontWeight: "700", color: palette.ink },
  brandTag: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: palette.mutedSoft,
  },
  headerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  examPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: palette.line,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  examDot: {
    width: 5,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: palette.indigo,
  },
  examPillText: { fontSize: 9, fontWeight: "600", color: palette.muted },
  daysPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderRadius: radius.pill,
    backgroundColor: palette.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  daysText: { fontSize: 10, fontWeight: "700", color: "#ffffff" },
  gear: { padding: 2 },
  tabBar: {
    flexDirection: "row",
    gap: 6,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: 6,
    padding: 5,
    borderRadius: radius.lg,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.lineSoft,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  tabActive: { backgroundColor: palette.indigoSoft },
  tabLabel: { fontSize: 12, fontWeight: "600", color: palette.mutedSoft },
  tabLabelActive: { color: palette.indigoDark },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: palette.bg,
  },
  loadingMark: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: palette.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: { fontSize: 12, color: palette.muted },
});
