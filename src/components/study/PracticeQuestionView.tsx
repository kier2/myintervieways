"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  History,
  RotateCcw,
  Send,
  Sparkles,
} from "lucide-react";
import { QuestionMetaBadges } from "@/components/study/QuestionMetaBadges";
import { EvaluationPanel } from "@/components/study/EvaluationPanel";
import { WhatToRememberBlock } from "@/components/study/WhatToRememberBlock";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import { ScorePill } from "@/components/ui/ScorePill";
import { evaluateAnswerLocally } from "@/lib/evaluator/rubric-evaluator";
import type {
  AISettings,
  CandidateProfile,
  NormalizedQuestion,
  PracticeAttempt,
  QuestionProgress,
  SelfAssessmentLevel,
  StudyMethod,
} from "@/types/study-guide";

interface PracticeQuestionViewProps {
  question: NormalizedQuestion;
  progress: QuestionProgress;
  studyMethod: StudyMethod;
  candidateProfile: CandidateProfile;
  aiSettings: AISettings;
  onSaveAttempt: (attempt: PracticeAttempt) => void;
  onSelectAssessment: (attemptId: string, level: SelfAssessmentLevel) => void;
  onResetPractice: () => void;
  onSelectQuestionId: (questionId: string) => void;
}

const ASSESSMENT_OPTIONS: Array<{
  level: SelfAssessmentLevel;
  label: string;
  activeClass: string;
}> = [
  {
    level: "needs_improvement",
    label: "Needs Improvement",
    activeClass:
      "border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-600 dark:bg-rose-950/60 dark:text-rose-200",
  },
  {
    level: "almost_there",
    label: "Almost There",
    activeClass:
      "border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-200",
  },
  {
    level: "confident",
    label: "Confident",
    activeClass:
      "border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
];

export function PracticeQuestionView({
  question,
  progress,
  studyMethod,
  candidateProfile,
  aiSettings,
  onSaveAttempt,
  onSelectAssessment,
  onResetPractice,
  onSelectQuestionId,
}: PracticeQuestionViewProps) {
  const [draftAnswer, setDraftAnswer] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeAttempt = progress.isRevealed
    ? progress.attempts.find((a) => a.attemptId === progress.activeAttemptId) ??
      progress.attempts[0]
    : undefined;

  const wordCount = draftAnswer.trim().split(/\s+/).filter(Boolean).length;

  async function handleSubmit() {
    const trimmed = draftAnswer.trim();
    if (!trimmed) {
      setValidationError(
        "Please write your answer first before submitting to reveal the review."
      );
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);

    try {
      let evaluation = evaluateAnswerLocally(question, trimmed, studyMethod);

      if (aiSettings.provider !== "offline") {
        const res = await fetch("/api/evaluate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question,
            userAnswer: trimmed,
            studyMethod,
            candidateProfile,
            provider: aiSettings.provider,
            apiKey: aiSettings.apiKey,
            model: aiSettings.model,
          }),
        });
        if (res.ok) {
          evaluation = await res.json();
        }
      }

      const attempt: PracticeAttempt = {
        attemptId: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        questionId: question.id,
        submittedAnswer: trimmed,
        createdAt: new Date().toISOString(),
        evaluation,
      };

      onSaveAttempt(attempt);
    } catch {
      const fallback = evaluateAnswerLocally(question, trimmed, studyMethod);
      onSaveAttempt({
        attemptId: `att_${Date.now()}`,
        questionId: question.id,
        submittedAnswer: trimmed,
        createdAt: new Date().toISOString(),
        evaluation: fallback,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePracticeAgain() {
    setDraftAnswer("");
    setValidationError(null);
    onResetPractice();
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {question.sectionTitle}
              </span>
              <QuestionMetaBadges question={question} progress={progress} />
            </div>
            {question.parentQuestionText ? (
              <p className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <span className="font-semibold">Parent question:</span>{" "}
                {question.parentQuestionText}
              </p>
            ) : null}
            <h2 className="text-base font-bold leading-snug text-slate-900 sm:text-lg dark:text-slate-100">
              {question.question}
            </h2>
          </div>
        </CardHeader>

        <CardContent>
          {!activeAttempt ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Mock Interview Mode — answer in your own words first. The
                  suggested answer stays hidden until you submit.
                </span>
                <span className="shrink-0 tabular-nums font-medium">
                  {wordCount} words
                </span>
              </div>

              <label htmlFor={`answer-input-${question.id}`} className="sr-only">
                Your practice answer
              </label>
              <textarea
                id={`answer-input-${question.id}`}
                rows={7}
                value={draftAnswer}
                onChange={(e) => {
                  setDraftAnswer(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Type how you would answer this out loud in simple, honest English..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />

              {validationError ? (
                <p
                  role="alert"
                  className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                >
                  {validationError}
                </p>
              ) : null}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tip:{" "}
                  {question.type === "behavioral" ||
                  question.type === "star-story"
                    ? "Use STAR (Situation, Task, Action, Result) with most detail on Action."
                    : question.type === "workflow"
                      ? "Explain clear step-by-step order, testing, and rollback/monitoring."
                      : "Keep it direct, natural, and honest."}
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="sm:w-auto w-full"
                >
                  {isSubmitting ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-pulse" />
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Answer
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* 1. Your Answer */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    1. Your Answer
                  </h3>
                  <Badge variant="outline">
                    {activeAttempt.submittedAnswer.trim().split(/\s+/).length}{" "}
                    words
                  </Badge>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeAttempt.submittedAnswer}
                </p>
              </div>

              {/* 2. Suggested Answer (Comparison) */}
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  2. Suggested Answer (Comparison)
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {question.suggestedAnswer}
                </p>
                {activeAttempt.evaluation.matchedKeyPoints.length > 0 ||
                activeAttempt.evaluation.missingKeyPoints.length > 0 ? (
                  <div className="mt-3 grid gap-2 border-t border-emerald-200/70 pt-3 text-xs sm:grid-cols-2 dark:border-emerald-900/50">
                    <div>
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                        Matched Key Points (
                        {activeAttempt.evaluation.matchedKeyPoints.length})
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">
                        {activeAttempt.evaluation.matchedKeyPoints.length > 0
                          ? activeAttempt.evaluation.matchedKeyPoints.join(" • ")
                          : "None detected yet."}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-amber-800 dark:text-amber-300">
                        Missing / Worth Adding (
                        {activeAttempt.evaluation.missingKeyPoints.length})
                      </p>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">
                        {activeAttempt.evaluation.missingKeyPoints.length > 0
                          ? activeAttempt.evaluation.missingKeyPoints.join(" • ")
                          : "All key points covered!"}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Honest Rating & Detailed Coaching */}
              <EvaluationPanel evaluation={activeAttempt.evaluation} />

              {/* 3. What to Remember */}
              <div className="space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  3. What to Remember
                </h3>
                <WhatToRememberBlock question={question} defaultOpen={false} />
              </div>

              {/* 4. Self-Assessment */}
              <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  4. Self-Assessment
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Rate how confident you feel answering this question out loud:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {ASSESSMENT_OPTIONS.map((option) => {
                    const selected =
                      activeAttempt.selfAssessment === option.level;
                    return (
                      <button
                        key={option.level}
                        type="button"
                        onClick={() =>
                          onSelectAssessment(
                            activeAttempt.attemptId,
                            option.level
                          )
                        }
                        className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                          selected
                            ? option.activeClass
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        }`}
                      >
                        {selected ? <Check className="h-4 w-4" /> : null}
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Practice Again */}
              <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  5. Ready for another pass? Hides the suggested answer again.
                </p>
                <Button
                  variant="secondary"
                  onClick={handlePracticeAgain}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw className="h-4 w-4" />
                  Practice Again
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attempt History for this question */}
      {progress.attempts.length > 0 ? (
        <CollapsibleSection
          title="Saved Attempts & Scores for This Question"
          subtitle={`${progress.attempts.length} saved practice attempt${
            progress.attempts.length > 1 ? "s" : ""
          }`}
          badge={<History className="h-3.5 w-3.5 text-slate-500" />}
          defaultOpen={false}
        >
          <ul className="space-y-2.5">
            {progress.attempts.map((attempt) => (
              <li
                key={attempt.attemptId}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(attempt.createdAt).toLocaleString()}
                  </span>
                  <div className="flex items-center gap-2">
                    {attempt.selfAssessment ? (
                      <Badge variant="outline" className="capitalize">
                        {attempt.selfAssessment.replace("_", " ")}
                      </Badge>
                    ) : null}
                    <ScorePill score={attempt.evaluation.score} size="sm" />
                  </div>
                </div>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {attempt.submittedAnswer}
                </p>
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      ) : null}

      {/* Related follow-up questions drill */}
      {question.followUps.length > 0 ? (
        <CollapsibleSection
          title="Follow-Up Questions to Practice"
          subtitle={`${question.followUps.length} recruiter follow-up drills`}
          defaultOpen={false}
        >
          <div className="space-y-2">
            {question.followUps.map((followUp) => (
              <button
                key={followUp.id}
                type="button"
                onClick={() => onSelectQuestionId(followUp.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-left text-sm font-medium text-slate-800 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-700"
              >
                <span>{followUp.question}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" />
              </button>
            ))}
          </div>
        </CollapsibleSection>
      ) : null}
    </div>
  );
}
