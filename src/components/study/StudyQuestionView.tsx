"use client";

import { ArrowRight, BookOpen, MessageSquareQuote, Play } from "lucide-react";
import { QuestionMetaBadges } from "@/components/study/QuestionMetaBadges";
import { WhatToRememberBlock } from "@/components/study/WhatToRememberBlock";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import type { NormalizedQuestion, QuestionProgress } from "@/types/study-guide";

interface StudyQuestionViewProps {
  question: NormalizedQuestion;
  progress: QuestionProgress;
  onStartPractice: (questionId: string) => void;
}

export function StudyQuestionView({
  question,
  progress,
  onStartPractice,
}: StudyQuestionViewProps) {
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

        <CardContent className="space-y-5">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/20">
            <div className="flex items-center gap-2 text-sm font-bold text-indigo-900 dark:text-indigo-200">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>Suggested Answer</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {question.suggestedAnswer}
            </p>
          </div>

          {question.spokenAnswer &&
          question.spokenAnswer !== question.suggestedAnswer ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                <MessageSquareQuote className="h-4 w-4 shrink-0" />
                <span>Natural Spoken Delivery</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {question.spokenAnswer}
              </p>
            </div>
          ) : null}

          <WhatToRememberBlock question={question} defaultOpen={true} />

          <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button
              variant="primary"
              onClick={() => onStartPractice(question.id)}
              className="w-full sm:w-auto"
            >
              <Play className="h-4 w-4" />
              Practice This Question Blind
            </Button>
          </div>
        </CardContent>
      </Card>

      {question.followUps.length > 0 ? (
        <CollapsibleSection
          title="Follow-Up Questions & Answers"
          subtitle={`${question.followUps.length} follow-ups for this topic`}
          defaultOpen={false}
        >
          <div className="space-y-3">
            {question.followUps.map((followUp) => (
              <div
                key={followUp.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {followUp.question}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {followUp.answer}
                </p>
                <div className="mt-3 flex justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onStartPractice(followUp.id)}
                  >
                    <span>Practice Follow-up</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      ) : null}
    </div>
  );
}
