"use client";

import { useState } from "react";
import { chaptersForExam } from "@/lib/chapters";
import { inDaysISO, todayISO } from "@/lib/logic";
import { useApp } from "@/lib/store";
import type { ExamType, Settings, TabKey } from "@/lib/types";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconFunnel,
  IconTarget,
} from "./icons";
import { Button, Card, cx } from "./ui";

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

export function SetupView({
  onComplete,
}: {
  onComplete: (tab: TabKey) => void;
}) {
  const { dispatch } = useApp();
  const [examType, setExamType] = useState<ExamType>("JEE");
  const [examDate, setExamDate] = useState(() => inDaysISO(120));
  const [dailyMinutes, setDailyMinutes] = useState(90);

  const chapters = chaptersForExam(examType);
  const totalHours = Math.round(
    chapters.reduce((sum, chapter) => sum + chapter.estimatedMinutes, 0) / 60,
  );

  const start = (sample: boolean) => {
    const settings: Settings = {
      examType,
      examDate: examDate || inDaysISO(120),
      dailyMinutes,
      setupComplete: true,
      currentChapterIds: [],
    };
    dispatch({ type: "setup", settings, sample });
    onComplete(sample ? "today" : "audit");
  };

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12">
      <section className="animate-rise">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
          <IconFunnel className="h-3.5 w-3.5" />
          Catch-Up Mode
        </span>
        <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl">
          You&apos;re not behind.
          <br />
          You&apos;re untriaged.
        </h1>
        <p className="mt-4 max-w-md text-pretty text-base leading-7 text-slate-600">
          Catch-Up turns an impossible backlog into a small, honest daily block —
          then protects the chapters your exam actually rewards.
        </p>

        <ul className="mt-7 space-y-3">
          {principles.map((principle, index) => (
            <li key={principle.title} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600/10 text-[11px] font-semibold text-indigo-700">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {principle.title}
                </p>
                <p className="mt-0.5 text-sm leading-5 text-slate-500">
                  {principle.body}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <IconTarget className="h-4 w-4 text-slate-400" />
            {chapters.length} chapters · ~{totalHours}h raw backlog
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:block" />
          <span>No account. Data stays in this browser.</span>
        </div>
      </section>

      <Card className="animate-rise overflow-hidden">
        <div className="border-b border-slate-100 bg-gradient-to-br from-indigo-50/70 via-white to-white px-5 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Build your catch-up plan
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Three answers. You can change them later.
          </p>
        </div>

        <div className="space-y-6 px-5 py-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Which exam?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["JEE", "NEET"] as const).map((exam) => (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setExamType(exam)}
                  className={cx(
                    "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                    examType === exam
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300",
                  )}
                >
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">
                      {exam}
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      {exam === "JEE"
                        ? "PCM · Engineering"
                        : "PCB · Medical"}
                    </span>
                  </span>
                  <span
                    className={cx(
                      "flex h-5 w-5 items-center justify-center rounded-full border",
                      examType === exam
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 text-transparent",
                    )}
                  >
                    <IconCheck className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-baseline justify-between">
              <label
                htmlFor="exam-date"
                className="text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Exam date
              </label>
              <span className="text-[11px] text-slate-400">
                Drives your feasibility math
              </span>
            </div>
            <input
              id="exam-date"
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
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-700">
                <IconClock className="h-4 w-4" />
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
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[45, 60, 90, 120, 150].map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => setDailyMinutes(minutes)}
                  className={cx(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition",
                    dailyMinutes === minutes
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-300",
                  )}
                >
                  {minutes}m
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-4 text-slate-400">
              Keep this honest. Catch-up sits on top of your current syllabus, so
              smaller is usually more sustainable.
            </p>
          </div>

          <div className="space-y-2">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => start(false)}
            >
              Start triage
              <IconArrowRight className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="md"
              className="w-full text-slate-500"
              onClick={() => start(true)}
            >
              Explore with sample data first
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
