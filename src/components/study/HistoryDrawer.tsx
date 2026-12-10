"use client";

import { ArrowRight, History } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { ScorePill } from "@/components/ui/ScorePill";
import type {
  NormalizedQuestion,
  PracticeAttempt,
  StoredProgressSnapshot,
} from "@/types/study-guide";

interface HistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  snapshot: StoredProgressSnapshot;
  questions: NormalizedQuestion[];
  onSelectQuestion: (questionId: string) => void;
}

export function HistoryDrawer({
  open,
  onClose,
  snapshot,
  questions,
  onSelectQuestion,
}: HistoryDrawerProps) {
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  const allAttempts: Array<{
    attempt: PracticeAttempt;
    question?: NormalizedQuestion;
  }> = [];

  for (const progress of Object.values(snapshot.progressByQuestion)) {
    for (const attempt of progress.attempts) {
      allAttempts.push({
        attempt,
        question: questionMap.get(attempt.questionId),
      });
    }
  }

  allAttempts.sort(
    (a, b) =>
      new Date(b.attempt.createdAt).getTime() -
      new Date(a.attempt.createdAt).getTime()
  );

  const avgScore =
    allAttempts.length > 0
      ? (
          allAttempts.reduce((sum, x) => sum + x.attempt.evaluation.score, 0) /
          allAttempts.length
        ).toFixed(1)
      : "—";

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Saved Scores & Practice History"
      subtitle={`${allAttempts.length} total attempt${
        allAttempts.length === 1 ? "" : "s"
      } • Average score: ${avgScore}/10`}
    >
      {allAttempts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          <History className="mb-2 h-8 w-8 text-slate-400" />
          <p className="font-medium text-slate-700 dark:text-slate-300">
            No practice attempts saved yet
          </p>
          <p className="mt-1 max-w-xs text-xs">
            Submit an answer in Practice Mode to save your honest 1–10 score,
            coaching feedback, and self-assessment history.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {allAttempts.map(({ attempt, question }) => (
            <li
              key={attempt.attemptId}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(attempt.createdAt).toLocaleString()}
                </span>
                <div className="flex items-center gap-1.5">
                  {attempt.selfAssessment ? (
                    <Badge variant="outline" className="capitalize">
                      {attempt.selfAssessment.replace("_", " ")}
                    </Badge>
                  ) : null}
                  <ScorePill score={attempt.evaluation.score} size="sm" />
                </div>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {question?.question ?? attempt.questionId}
              </p>
              <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                {attempt.submittedAnswer}
              </p>
              <div className="mt-2.5 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onSelectQuestion(attempt.questionId);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <span>Open Question</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Drawer>
  );
}
