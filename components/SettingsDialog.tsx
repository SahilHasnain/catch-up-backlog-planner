"use client";

import { useState } from "react";
import { todayISO } from "@/lib/logic";
import { clearState } from "@/lib/storage";
import { useApp } from "@/lib/store";
import type { ExamType } from "@/lib/types";
import { IconSettings } from "./icons";
import { Button, Modal, cx } from "./ui";

export function SettingsDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <SettingsDialogContent onClose={onClose} />;
}

function SettingsDialogContent({ onClose }: { onClose: () => void }) {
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

  const reset = () => {
    clearState();
    dispatch({ type: "reset" });
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Settings"
      description="Your plan, your rules. Changes are saved on this device."
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-600 hover:bg-rose-50"
            onClick={() => setConfirmReset(true)}
          >
            Reset app
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save}>
              Save changes
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Exam
          </p>
          <div className="grid grid-cols-2 gap-2">
            {(["JEE", "NEET"] as const).map((exam) => (
              <button
                key={exam}
                type="button"
                onClick={() => setExamType(exam)}
                className={cx(
                  "rounded-xl border px-3 py-2 text-sm font-medium transition",
                  examType === exam
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                )}
              >
                {exam}
              </button>
            ))}
          </div>
          {examChanged ? (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-4 text-amber-800">
              Switching exam rebuilds your backlog list. Existing progress on
              this exam type is reset.
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="settings-date"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Exam date
          </label>
          <input
            id="settings-date"
            type="date"
            value={examDate}
            min={todayISO()}
            onChange={(event) => setExamDate(event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Daily catch-up block
            </span>
            <span className="text-sm font-semibold text-indigo-700">
              {dailyMinutes} min
            </span>
          </div>
          <input
            type="range"
            min={30}
            max={180}
            step={15}
            value={dailyMinutes}
            onChange={(event) => setDailyMinutes(Number(event.target.value))}
            className="w-full accent-indigo-600"
            aria-label="Daily catch-up minutes"
          />
        </div>

        {confirmReset ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
            <p className="text-sm font-medium text-rose-800">
              Reset everything?
            </p>
            <p className="mt-0.5 text-xs leading-4 text-rose-700">
              This deletes your audit, progress and drops on this device.
            </p>
            <div className="mt-2 flex gap-2">
              <Button variant="danger" size="sm" onClick={reset}>
                Yes, delete my data
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <IconSettings className="h-3.5 w-3.5" />
            Everything is stored locally. No account needed.
          </p>
        )}
      </div>
    </Modal>
  );
}
