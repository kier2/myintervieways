"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  History,
  ListFilter,
  Moon,
  PenLine,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { HistoryDrawer } from "@/components/study/HistoryDrawer";
import { PracticeQuestionView } from "@/components/study/PracticeQuestionView";
import { QuestionMetaBadges } from "@/components/study/QuestionMetaBadges";
import { QuestionSidebar } from "@/components/study/QuestionSidebar";
import { ReferenceGuideDrawer } from "@/components/study/ReferenceGuideDrawer";
import { SettingsDrawer } from "@/components/study/SettingsDrawer";
import { StudyQuestionView } from "@/components/study/StudyQuestionView";
import { Button } from "@/components/ui/Button";
import {
  practiceProgressRepository,
  studyGuideRepository,
} from "@/lib/repositories";
import { progressStore } from "@/lib/stores/progress-store";
import type {
  AISettings,
  AppMode,
  NormalizedQuestion,
  PracticeAttempt,
  QuestionProgress,
  SelfAssessmentLevel,
} from "@/types/study-guide";

type ConfidenceFilter = "all" | "unpracticed" | SelfAssessmentLevel;

const EMPTY_PROGRESS = (questionId: string): QuestionProgress => ({
  questionId,
  isRevealed: false,
  attempts: [],
});

export function InterviewStudyApp() {
  const guide = useMemo(() => studyGuideRepository.getGuide(), []);
  const allQuestions = useMemo(
    () => studyGuideRepository.getAllQuestions(true),
    []
  );

  const [mode, setMode] = useState<AppMode>("practice");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [includeFollowUps, setIncludeFollowUps] = useState<boolean>(true);
  const [confidenceFilter, setConfidenceFilter] =
    useState<ConfidenceFilter>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    allQuestions[0]?.id ?? ""
  );
  const [mobileListOpen, setMobileListOpen] = useState<boolean>(false);

  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const [themeOverride, setThemeOverride] = useState<"light" | "dark" | null>(
    null
  );
  const systemPrefersDark = useSyncExternalStore(
    (callback) => {
      if (typeof window === "undefined") return () => {};
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false
  );

  const isDark = themeOverride ? themeOverride === "dark" : systemPrefersDark;

  const snapshot = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot
  );

  const aiSettings = useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getAISettingsSnapshot,
    progressStore.getServerAISettings
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  function toggleTheme() {
    setThemeOverride(isDark ? "light" : "dark");
  }

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return allQuestions.filter((q) => {
      if (!includeFollowUps && q.isFollowUp) return false;
      if (sectionFilter !== "all" && q.sectionId !== sectionFilter) {
        return false;
      }

      const progress = snapshot.progressByQuestion[q.id];
      if (confidenceFilter === "unpracticed") {
        if (progress && progress.attempts.length > 0) return false;
      } else if (confidenceFilter !== "all") {
        if (progress?.latestSelfAssessment !== confidenceFilter) return false;
      }

      if (query) {
        const haystack =
          `${q.question} ${q.sectionTitle} ${q.type} ${q.suggestedAnswer}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [
    allQuestions,
    includeFollowUps,
    sectionFilter,
    confidenceFilter,
    searchQuery,
    snapshot,
  ]);

  const activeQuestion: NormalizedQuestion | undefined = useMemo(() => {
    return (
      filteredQuestions.find((q) => q.id === selectedQuestionId) ??
      allQuestions.find((q) => q.id === selectedQuestionId) ??
      filteredQuestions[0] ??
      allQuestions[0]
    );
  }, [filteredQuestions, allQuestions, selectedQuestionId]);

  const activeIndex = activeQuestion
    ? filteredQuestions.findIndex((q) => q.id === activeQuestion.id)
    : -1;

  const stats = useMemo(() => {
    const primaryCount = allQuestions.filter((q) => !q.isFollowUp).length;
    const practicedIds = Object.values(snapshot.progressByQuestion).filter(
      (p) => p.attempts.length > 0
    );
    const allScores = practicedIds.flatMap((p) =>
      p.attempts.map((a) => a.evaluation.score)
    );
    const avgScore =
      allScores.length > 0
        ? (
            allScores.reduce((sum, score) => sum + score, 0) / allScores.length
          ).toFixed(1)
        : "—";
    const confidentCount = practicedIds.filter(
      (p) => p.latestSelfAssessment === "confident"
    ).length;
    const checklistDone = guide.studyChecklist.filter(
      (_, idx) => snapshot.checklistCompleted[idx]
    ).length;

    return {
      primaryCount,
      practicedCount: practicedIds.length,
      avgScore,
      confidentCount,
      checklistDone,
      checklistTotal: guide.studyChecklist.length,
    };
  }, [allQuestions, snapshot, guide.studyChecklist]);

  function handleSaveAttempt(attempt: PracticeAttempt) {
    progressStore.saveAttempt(attempt);
  }

  function handleSelectAssessment(attemptId: string, level: SelfAssessmentLevel) {
    if (!activeQuestion) return;
    progressStore.updateSelfAssessment(activeQuestion.id, attemptId, level);
  }

  function handleResetPractice() {
    if (!activeQuestion) return;
    progressStore.resetActivePractice(activeQuestion.id);
  }

  function handleToggleChecklist(index: number) {
    progressStore.toggleChecklistItem(index);
  }

  function handleSaveAISettings(next: AISettings) {
    progressStore.updateAISettings(next);
  }

  function handleImportBackup(rawJson: string) {
    progressStore.importSnapshot(rawJson);
  }

  function handleClearAll() {
    progressStore.clearAll();
  }

  function selectQuestion(questionId: string, targetMode?: AppMode) {
    setSelectedQuestionId(questionId);
    if (targetMode) setMode(targetMode);
    setMobileListOpen(false);
  }

  function goRelative(delta: number) {
    if (filteredQuestions.length === 0) return;
    const currentIdx = activeIndex >= 0 ? activeIndex : 0;
    const nextIdx =
      (currentIdx + delta + filteredQuestions.length) %
      filteredQuestions.length;
    setSelectedQuestionId(filteredQuestions[nextIdx].id);
  }

  const activeProgress = activeQuestion
    ? snapshot.progressByQuestion[activeQuestion.id] ??
      EMPTY_PROGRESS(activeQuestion.id)
    : undefined;

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky App Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg dark:text-slate-100">
                {guide.appTitle}
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {guide.role}
              </p>
            </div>

            <div className="flex items-center gap-1 sm:hidden">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Mode Switcher */}
            <div
              role="group"
              aria-label="App mode"
              className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950"
            >
              <button
                type="button"
                onClick={() => setMode("practice")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  mode === "practice"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                <PenLine className="h-3.5 w-3.5" />
                <span>Practice</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("study")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                  mode === "study"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Study</span>
              </button>
            </div>

            {/* Utility Actions */}
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setGuideOpen(true)}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span>
                  Guide ({stats.checklistDone}/{stats.checklistTotal})
                </span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setHistoryOpen(true)}
              >
                <History className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">History</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSettingsOpen(true)}
                aria-label="Settings and backup"
              >
                <Settings className="h-3.5 w-3.5" />
              </Button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle color theme"
                className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:py-6">
        {/* Progress Summary Strip */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Practiced
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums">
              {stats.practicedCount}{" "}
              <span className="text-xs font-normal text-slate-400">
                / {allQuestions.length} total
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Average Score
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums">
              {stats.avgScore}
              <span className="text-xs font-normal text-slate-400"> / 10</span>
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Confident
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              {stats.confidentCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Checklist
            </p>
            <p className="mt-0.5 text-base font-bold tabular-nums">
              {stats.checklistDone}{" "}
              <span className="text-xs font-normal text-slate-400">
                / {stats.checklistTotal}
              </span>
            </p>
          </div>
        </div>

        {/* Section Tabs + Search & Confidence Filter */}
        <div className="mb-4 space-y-2.5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSectionFilter("all")}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sectionFilter === "all"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              All Sections
            </button>
            {guide.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setSectionFilter(section.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  sectionFilter === section.id
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {section.title}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions (e.g. Cloudways, ACF, 525, STAR)..."
                className="min-h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by confidence"
                value={confidenceFilter}
                onChange={(e) =>
                  setConfidenceFilter(e.target.value as ConfidenceFilter)
                }
                className="min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="all">All Statuses</option>
                <option value="unpracticed">Unpracticed</option>
                <option value="needs_improvement">Needs Improvement</option>
                <option value="almost_there">Almost There</option>
                <option value="confident">Confident</option>
              </select>

              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={includeFollowUps}
                  onChange={(e) => setIncludeFollowUps(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                />
                <span>Include Follow-ups</span>
              </label>
            </div>
          </div>
        </div>

        {/* Mobile Question Switcher Bar */}
        <div className="mb-4 flex items-center justify-between gap-2 lg:hidden">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMobileListOpen((prev) => !prev)}
          >
            <ListFilter className="h-4 w-4" />
            <span>
              {mobileListOpen
                ? "Hide Question List"
                : `Questions (${filteredQuestions.length})`}
            </span>
          </Button>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => goRelative(-1)}
              disabled={filteredQuestions.length <= 1}
              aria-label="Previous question"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </Button>
            <span className="px-1 text-xs font-semibold tabular-nums text-slate-500">
              {filteredQuestions.length > 0 && activeIndex >= 0
                ? `${activeIndex + 1}/${filteredQuestions.length}`
                : "0/0"}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => goRelative(1)}
              disabled={filteredQuestions.length <= 1}
              aria-label="Next question"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Question Sidebar */}
          <aside
            className={`${
              mobileListOpen ? "block" : "hidden"
            } lg:col-span-4 lg:block`}
          >
            <QuestionSidebar
              questions={filteredQuestions}
              allQuestions={allQuestions}
              activeQuestionId={activeQuestion?.id}
              progressByQuestion={snapshot.progressByQuestion}
              hasActiveSearchOrConfidenceFilter={
                Boolean(searchQuery.trim()) || confidenceFilter !== "all"
              }
              onSelectQuestion={(id) => selectQuestion(id)}
            />
          </aside>

          {/* Active Question Workspace */}
          <div className="min-w-0 lg:col-span-8">
            {activeQuestion && activeProgress ? (
              <div className="space-y-4">
                {/* Desktop Prev/Next bar */}
                <div className="hidden items-center justify-between lg:flex">
                  <QuestionMetaBadges
                    question={activeQuestion}
                    progress={activeProgress}
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goRelative(-1)}
                      disabled={filteredQuestions.length <= 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-xs font-semibold tabular-nums text-slate-500">
                      {activeIndex >= 0
                        ? `${activeIndex + 1} of ${filteredQuestions.length}`
                        : ""}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => goRelative(1)}
                      disabled={filteredQuestions.length <= 1}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {mode === "practice" ? (
                  <PracticeQuestionView
                    key={activeQuestion.id}
                    question={activeQuestion}
                    progress={activeProgress}
                    studyMethod={guide.studyMethod}
                    candidateProfile={guide.candidateProfile}
                    aiSettings={aiSettings}
                    onSaveAttempt={handleSaveAttempt}
                    onSelectAssessment={handleSelectAssessment}
                    onResetPractice={handleResetPractice}
                    onSelectQuestionId={(id) => selectQuestion(id, "practice")}
                  />
                ) : (
                  <StudyQuestionView
                    question={activeQuestion}
                    progress={activeProgress}
                    onStartPractice={(id) => selectQuestion(id, "practice")}
                  />
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                Select a question to start studying.
              </div>
            )}
          </div>
        </div>
      </main>

      <ReferenceGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        guide={guide}
        checklistCompleted={snapshot.checklistCompleted}
        onToggleChecklist={handleToggleChecklist}
      />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        snapshot={snapshot}
        questions={allQuestions}
        onSelectQuestion={(id) => selectQuestion(id, "practice")}
      />

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        aiSettings={aiSettings}
        onSaveAISettings={handleSaveAISettings}
        onExportBackup={() => practiceProgressRepository.exportSnapshot()}
        onImportBackup={handleImportBackup}
        onClearAll={handleClearAll}
      />
    </div>
  );
}
