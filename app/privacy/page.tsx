import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy · Catch-Up",
  description:
    "Learn how Catch-Up stores study-plan information locally and protects your privacy.",
};

const sections = [
  {
    title: "Information Catch-Up stores",
    paragraphs: [
      "Catch-Up does not ask you to create an account, and the app does not send your study plan to a Catch-Up server. The web app stores the exam type and date, daily time budget, chapter audit choices, priorities, coverage decisions, study progress, and drop reasons in this browser's local storage.",
      "The mobile app stores the same kinds of plan information locally on your device using AsyncStorage. We do not receive or control that device storage.",
      "Please do not enter sensitive personal information into chapter names, notes, or other app fields. Catch-Up only needs study-planning choices.",
    ],
  },
  {
    title: "How to remove your data",
    paragraphs: [
      "Use Reset app in Settings to remove the Catch-Up plan stored by the app. You can also clear this site's local storage in your browser settings. Uninstalling the mobile app or clearing its app storage removes its locally stored plan.",
      "Clearing browser or app storage is permanent for that copy of your plan. Catch-Up has no account-based backup or recovery service.",
    ],
  },
  {
    title: "Hosting and third parties",
    paragraphs: [
      "The website is hosted as a static site by GitHub Pages. When you visit it, GitHub may process technical information such as your IP address, browser, and requested pages as part of providing and securing its hosting service. That processing is governed by GitHub's own privacy terms.",
      "Catch-Up does not include advertising, analytics, or third-party tracking tools. The app's curriculum and planning logic are bundled with the site; your plan is not submitted to an API.",
    ],
  },
  {
    title: "Children and students",
    paragraphs: [
      "Catch-Up is a study tool and is not designed to collect personal information from children. The app works without names, contact details, or account registration. A parent or guardian can clear locally stored data using the instructions above.",
    ],
  },
  {
    title: "Changes and contact",
    paragraphs: [
      "This policy may be updated if the app's data practices change. The date below indicates the latest revision. For privacy questions or requests, open an issue in the project's public GitHub repository; do not include personal or sensitive information in a public issue.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
        >
          <span aria-hidden="true">←</span> Back to Catch-Up
        </Link>

        <header className="mt-10 rounded-3xl border border-indigo-100 bg-white/90 p-6 shadow-sm shadow-slate-900/5 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">
            Catch-Up · Privacy
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            Privacy policy
          </h1>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            Your study plan belongs to you. Catch-Up is designed to work without
            an account or a Catch-Up server.
          </p>
          <p className="mt-5 text-xs font-medium text-slate-400">
            Effective date: December 4, 2026
          </p>
        </header>

        <div className="mt-6 space-y-4">
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-200/80 bg-white/85 p-6 shadow-sm shadow-slate-900/[0.025] sm:p-8"
            >
              <div className="flex items-start gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                    {section.title}
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-7 text-slate-600">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                    {section.title === "Hosting and third parties" ? (
                      <p>
                        Read the{" "}
                        <a
                          href="https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement"
                          className="font-medium text-indigo-700 underline decoration-indigo-200 underline-offset-4 hover:text-indigo-900"
                          target="_blank"
                          rel="noreferrer"
                        >
                          GitHub Privacy Statement
                        </a>
                        .
                      </p>
                    ) : null}
                    {section.title === "Changes and contact" ? (
                      <p>
                        <a
                          href="https://github.com/SahilHasnain/catch-up-backlog-planner/issues"
                          className="font-medium text-indigo-700 underline decoration-indigo-200 underline-offset-4 hover:text-indigo-900"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Contact the project on GitHub
                        </a>
                        .
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        <footer className="flex flex-col gap-2 px-1 py-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>Catch-Up · Backlog triage for JEE &amp; NEET</span>
          <Link href="/" className="font-medium text-slate-500 hover:text-slate-800">
            Return to the app
          </Link>
        </footer>
      </div>
    </main>
  );
}
