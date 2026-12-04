import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  palette,
  radius,
  spacing,
  toneStyles,
  type Tone,
} from "@/constants/catchup";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "subtle" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonColors: Record<
  ButtonVariant,
  { bg: string; fg: string; border: string }
> = {
  primary: { bg: palette.indigo, fg: "#ffffff", border: palette.indigo },
  secondary: {
    bg: palette.surface,
    fg: palette.inkSoft,
    border: palette.line,
  },
  ghost: { bg: "transparent", fg: palette.muted, border: "transparent" },
  subtle: { bg: palette.slateSoft, fg: palette.inkSoft, border: palette.slateSoft },
  danger: { bg: palette.roseSoft, fg: palette.rose, border: palette.roseLine },
};

const buttonPadding: Record<ButtonSize, { padH: number; padV: number; font: number }> = {
  sm: { padH: 10, padV: 6, font: 12 },
  md: { padH: 14, padV: 10, font: 14 },
  lg: { padH: 18, padV: 14, font: 15 },
};

export function AppButton({
  label,
  onPress,
  variant = "secondary",
  size = "md",
  icon,
  disabled,
  full,
  style,
}: {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  disabled?: boolean;
  full?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = buttonColors[variant];
  const pad = buttonPadding[size];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          paddingHorizontal: pad.padH,
          paddingVertical: pad.padV,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
        full && styles.fullWidth,
        style,
      ]}
    >
      {icon ? (
        <Ionicons name={icon} size={pad.font + 3} color={colors.fg} />
      ) : null}
      <Text style={{ color: colors.fg, fontSize: pad.font, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  tone = "slate",
  label,
}: {
  icon: IconName;
  onPress?: () => void;
  tone?: Tone;
  label: string;
}) {
  const colors = toneStyles[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: colors.bg, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icon} size={18} color={colors.fg} />
    </Pressable>
  );
}

export function Badge({
  children,
  tone = "slate",
  icon,
}: {
  children: ReactNode;
  tone?: Tone;
  icon?: IconName;
}) {
  const colors = toneStyles[tone];
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      {icon ? <Ionicons name={icon} size={10} color={colors.fg} /> : null}
      <Text style={[styles.badgeText, { color: colors.fg }]}>{children}</Text>
    </View>
  );
}

export function ProgressBar({
  value,
  tone = "indigo",
  height = 8,
}: {
  value: number;
  tone?: Tone;
  height?: number;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View style={[styles.progressTrack, { height }]}>
      <View
        style={{
          width: `${clamped}%`,
          height: "100%",
          borderRadius: radius.pill,
          backgroundColor: toneStyles[tone].fg,
        }}
      />
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
  tone = "indigo",
  small,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  tone?: Tone;
  small?: boolean;
}) {
  const colors = toneStyles[tone];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(active) }}
      style={({ pressed }) => [
        styles.chip,
        small && styles.chipSmall,
        {
          backgroundColor: active ? colors.fg : colors.bg,
          borderColor: active ? colors.fg : colors.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Text
        style={[
          styles.chipText,
          small && styles.chipSmallText,
          { color: active ? "#ffffff" : colors.fg },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Muted({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function WeightMeter({ value }: { value: number }) {
  const filled = Math.max(1, Math.min(5, value));
  return (
    <View style={styles.weightRow} accessibilityLabel={`Weightage ${filled} of 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <View
          key={index}
          style={{
            width: 3,
            height: 6 + index * 2,
            marginRight: 2,
            borderRadius: 2,
            backgroundColor:
              index < filled ? palette.indigo : palette.line,
          }}
        />
      ))}
    </View>
  );
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.modalRoot}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close"
        />
        <View style={styles.sheet}>
          <SafeAreaView edges={["bottom"]} style={styles.sheetSafe}>
            <View style={styles.sheetHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>{title}</Text>
                {description ? (
                  <Text style={styles.sheetDescription}>{description}</Text>
                ) : null}
              </View>
              <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close">
                <Ionicons name="close" size={20} color={palette.muted} />
              </Pressable>
            </View>
            <ScrollView
              style={styles.sheetScroll}
              contentContainerStyle={styles.sheetScrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
            {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.lineSoft,
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 1,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  fullWidth: { alignSelf: "stretch" },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 10, fontWeight: "600" },
  progressTrack: {
    width: "100%",
    borderRadius: radius.pill,
    backgroundColor: palette.slateSoft,
    overflow: "hidden",
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipSmall: { paddingHorizontal: 8, paddingVertical: 4 },
  chipText: { fontSize: 12, fontWeight: "600" },
  chipSmallText: { fontSize: 10 },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: palette.mutedSoft,
  },
  muted: { fontSize: 12, lineHeight: 17, color: palette.muted },
  divider: { height: 1, backgroundColor: palette.lineSoft },
  weightRow: { flexDirection: "row", alignItems: "flex-end" },
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15,23,42,0.45)",
  },
  sheet: {
    maxHeight: "88%",
    backgroundColor: palette.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  sheetSafe: { maxHeight: "100%" },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: palette.lineSoft,
  },
  sheetTitle: { fontSize: 17, fontWeight: "700", color: palette.ink },
  sheetDescription: {
    marginTop: 3,
    fontSize: 12,
    lineHeight: 17,
    color: palette.muted,
  },
  sheetScroll: { flexGrow: 0 },
  sheetScrollContent: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  sheetFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: palette.lineSoft,
    backgroundColor: palette.surfaceSoft,
  },
});
