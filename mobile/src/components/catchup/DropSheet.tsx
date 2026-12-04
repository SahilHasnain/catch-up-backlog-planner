import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { palette, radius, spacing } from "@/constants/catchup";
import { DROP_REASONS } from "@/lib/logic";

import { AppButton, Sheet } from "./ui";

export function DropSheet({
  chapterName,
  onClose,
  onConfirm,
}: {
  chapterName: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState<string>(DROP_REASONS[0]);
  const [custom, setCustom] = useState("");
  const finalReason = reason === "Other" ? custom.trim() : reason;

  return (
    <Sheet
      open
      onClose={onClose}
      title="Drop this chapter?"
      description={`Dropping “${chapterName}” removes it from your daily plan on purpose. You can still recover it later.`}
      footer={
        <>
          <AppButton label="Keep it" variant="ghost" onPress={onClose} />
          <AppButton
            label="Drop chapter"
            icon="cut-outline"
            variant="danger"
            disabled={!finalReason}
            onPress={() => onConfirm(finalReason)}
          />
        </>
      }
    >
      {DROP_REASONS.map((option) => {
        const selected = reason === option;
        return (
          <Pressable
            key={option}
            onPress={() => setReason(option)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            <View style={[styles.radio, selected && styles.radioSelected]}>
              {selected ? <View style={styles.radioDot} /> : null}
            </View>
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}
      {reason === "Other" ? (
        <TextInput
          value={custom}
          onChangeText={setCustom}
          placeholder="What made you decide this?"
          placeholderTextColor={palette.mutedSoft}
          style={styles.input}
          autoFocus
        />
      ) : null}
      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={15} color={palette.mutedSoft} />
        <Text style={styles.noteText}>
          Dropping is not failing. It turns a guilt item into a deliberate
          decision — and makes the plan fit the time you actually have.
        </Text>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionSelected: {
    borderColor: palette.indigoLine,
    backgroundColor: palette.indigoSoft,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.line,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { backgroundColor: palette.indigo, borderColor: palette.indigo },
  radioDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: "#ffffff",
  },
  optionText: { flex: 1, fontSize: 14, color: palette.inkSoft },
  input: {
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.line,
    backgroundColor: palette.surface,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: palette.ink,
  },
  note: {
    flexDirection: "row",
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceSoft,
    padding: spacing.md,
  },
  noteText: { flex: 1, fontSize: 11, lineHeight: 16, color: palette.muted },
});
