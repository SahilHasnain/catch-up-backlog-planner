"use client";

import { useState } from "react";
import { DROP_REASONS } from "@/lib/logic";
import { IconScissors } from "./icons";
import { Button, Modal, cx } from "./ui";

interface DropDialogProps {
  open: boolean;
  itemName: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function DropDialog({ open, ...props }: DropDialogProps) {
  // Mounting a fresh instance each time the dialog opens resets the reason
  // selection without a state-syncing effect.
  if (!open) return null;
  return <DropDialogContent {...props} />;
}

function DropDialogContent({
  itemName,
  onClose,
  onConfirm,
}: Omit<DropDialogProps, "open">) {
  const [reason, setReason] = useState<string>(DROP_REASONS[0]);
  const [custom, setCustom] = useState("");

  const finalReason = reason === "Other" ? custom.trim() : reason;

  return (
    <Modal
      open
      onClose={onClose}
      title="Drop this chapter?"
      description={`Dropping “${itemName}” removes it from your daily plan on purpose. You can still recover it later.`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Keep it
          </Button>
          <Button
            variant="danger"
            disabled={!finalReason}
            onClick={() => onConfirm(finalReason)}
          >
            <IconScissors className="h-4 w-4" />
            Drop chapter
          </Button>
        </>
      }
    >
      <div className="space-y-1.5">
        {DROP_REASONS.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setReason(option)}
            className={cx(
              "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition",
              reason === option
                ? "border-indigo-300 bg-indigo-50/70 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
            )}
          >
            <span
              className={cx(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                reason === option
                  ? "border-indigo-600 bg-indigo-600"
                  : "border-slate-300 bg-white",
              )}
            >
              {reason === option ? (
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              ) : null}
            </span>
            {option}
          </button>
        ))}
      </div>
      {reason === "Other" ? (
        <input
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          placeholder="What made you decide this?"
          className="mt-3 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
        />
      ) : null}
      <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-4 text-slate-500">
        Dropping is not the same as failing. It converts a guilt item into a
        deliberate decision — and it makes your plan fit the time you actually
        have.
      </p>
    </Modal>
  );
}
