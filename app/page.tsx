"use client";

import Link from "next/link";
import { useState } from "react";
import { AuditView } from "@/components/AuditView";
import { ReviewView } from "@/components/ReviewView";
import { SettingsDialog } from "@/components/SettingsDialog";
import { SetupView } from "@/components/SetupView";
import { TodayView } from "@/components/TodayView";
import {
  IconAudit,
  IconClock,
  IconFunnel,
  IconReview,
  IconSettings,
  IconToday,
} from "@/components/icons";
import { cx } from "@/components/ui";
import { daysUntil, formatDate } from "@/lib/logic";
import { AppProvider, useApp } from "@/lib/store";
import type { TabKey } from "@/lib/types";

const tabs: { key: TabKey; label: string; icon: typeof IconToday }[] = [
  { key: "today", label: "Today", icon: IconToday },
  { key: "audit", label: "Audit", icon: IconAudit },
  { key: "review", label: "Review", icon: IconReview },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm shadow-slate-900/20">
        <IconFunnel className="h-4 w-4" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold tracking-tight text-slate-900">
          Catch-Up
        </span>
        {!compact ? (
          <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
            Backlog triage
          </span>
        ) : null}
      </span>
    </div>
  );
}

function TabNav({
  tab,
  onChange,
  className,
}: {
  tab: TabKey;
  onChange: (tab: TabKey) => void;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label="Sections" className={cx("flex items-center gap-1", className)}>
      {tabs.map((entry) => {
        const Icon = entry.icon;
        const active = tab === entry.key;
        return (
          <button
            key={entry.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(entry.key)}
            className={cx(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
              active
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {entry.label}
          </button>
        );
      })}
    </div>
  );
}

function CatchUpApp() {
  const { state, hydrated, dispatch } = useApp();
  const [tab, setTab] = useState<TabKey>("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmExitSample, setConfirmExitSample] = useState(false);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <div className="animate-pulse">
          <Brand />
        </div>
        <p className="text-xs text-slate-400">Loading your catch-up plan…</p>
      </div>
    );
  }

  if (!state.settings.setupComplete) {
    return (
      <div className="min-h-screen">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4">
          <Brand />
          <span className="text-[11px] text-slate-400">
            Local-first · no account
          </span>
        </header>
        <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-2 sm:pt-8">
          <SetupView onComplete={setTab} />
        </main>
        <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-center text-[10px] text-slate-400">
          <Link
            href="/privacy"
            className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-slate-800"
          >
            Privacy policy
          </Link>
        </footer>
      </div>
    );
  }

  const days = daysUntil(state.settings.examDate);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4">
          <Brand />
          <nav className="hidden sm:block">
            <TabNav tab={tab} onChange={setTab} />
          </nav>
          <div className="flex items-center gap-1.5">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-500 md:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              {state.settings.examType} · {formatDate(state.settings.examDate, true)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white">
              <IconClock className="h-3.5 w-3.5" />
              {days}d
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <IconSettings className="h-4 w-4" />
            </button>
          </div>
        </div>
        <nav className="mx-auto w-full max-w-5xl overflow-x-auto px-4 pb-2 sm:hidden">
          <TabNav tab={tab} onChange={setTab} />
        </nav>
      </header>

      {state.sampleMode ? (
        <aside className="mx-auto mt-4 flex w-full max-w-5xl flex-col gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-indigo-950">
              You’re exploring sample data
            </p>
            <p className="mt-0.5 text-xs leading-5 text-indigo-800">
              {confirmExitSample
                ? "This replaces the demo with a fresh, empty audit for your exam. Sample progress will be cleared."
                : "Your demo changes stay on this device. Start your own audit whenever you’re ready."}
            </p>
          </div>
          {confirmExitSample ? (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmExitSample(false)}
                className="rounded-lg px-3 py-2 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
              >
                Keep exploring
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "exitSample" });
                  setTab("audit");
                  setConfirmExitSample(false);
                }}
                className="rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-800"
              >
                Start my audit
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmExitSample(true)}
              className="shrink-0 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-100"
            >
              Exit sample
            </button>
          )}
        </aside>
      ) : null}

      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-16">
        {tab === "today" ? (
          <TodayView
            onOpenAudit={() => setTab("audit")}
            onOpenReview={() => setTab("review")}
          />
        ) : null}
        {tab === "audit" ? (
          <AuditView
            onOpenToday={() => setTab("today")}
            onOpenReview={() => setTab("review")}
          />
        ) : null}
        {tab === "review" ? (
          <ReviewView
            onOpenAudit={() => setTab("audit")}
            onOpenToday={() => setTab("today")}
          />
        ) : null}
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-8">
        <div className="flex flex-col items-center justify-center gap-2 text-center text-[10px] leading-4 text-slate-400 sm:flex-row sm:gap-4">
          <p>
            Catch-Up · your plan stays in this browser. Built for decisions, not
            guilt.
          </p>
          <Link
            href="/privacy"
            className="font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-slate-800"
          >
            Privacy policy
          </Link>
        </div>
      </footer>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <CatchUpApp />
    </AppProvider>
  );
}
