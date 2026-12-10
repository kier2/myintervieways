"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, CornerDownRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ScorePill } from "@/components/ui/ScorePill";
import type { NormalizedQuestion, QuestionProgress } from "@/types/study-guide";

interface SidebarGroup {
  primary?: NormalizedQuestion;
  primaryId: string;
  followUps: NormalizedQuestion[];
}

interface QuestionSidebarProps {
  questions: NormalizedQuestion[];
  allQuestions: NormalizedQuestion[];
  activeQuestionId?: string;
  progressByQuestion: Record<string, QuestionProgress>;
  hasActiveSearchOrConfidenceFilter: boolean;
  onSelectQuestion: (questionId: string) => void;
}

function QuestionItemButton({
  question,
  isSelected,
  progress,
  compact = false,
  onSelect,
}: {
  question: NormalizedQuestion;
  isSelected: boolean;
  progress?: QuestionProgress;
  compact?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full rounded-xl border text-left transition-colors ${
        compact ? "p-2.5" : "p-3"
      } ${
        isSelected
          ? "border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40"
          : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={`line-clamp-2 font-semibold leading-snug text-slate-900 dark:text-slate-100 ${
            compact ? "text-[11px]" : "text-xs"
          }`}
        >
          {compact ? (
            <span className="inline-flex items-start gap-1.5">
              <CornerDownRight className="mt-0.5 h-3 w-3 shrink-0 text-indigo-400" />
              <span>{question.question}</span>
            </span>
          ) : (
            question.question
          )}
        </p>
        {progress?.bestScore !== undefined ? (
          <ScorePill score={progress.bestScore} size="sm" />
        ) : null}
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        {question.priority === "highest" ? (
          <Badge variant="danger">Top Priority</Badge>
        ) : null}
        {!compact ? (
          <Badge variant="default" className="capitalize">
            {question.type.replace("-", " ")}
          </Badge>
        ) : null}
        {progress?.latestSelfAssessment ? (
          <Badge
            variant={
              progress.latestSelfAssessment === "confident"
                ? "success"
                : progress.latestSelfAssessment === "almost_there"
                  ? "warning"
                  : "danger"
            }
          >
            {progress.latestSelfAssessment.replace("_", " ")}
          </Badge>
        ) : null}
      </div>
    </button>
  );
}

export function QuestionSidebar({
  questions,
  allQuestions,
  activeQuestionId,
  progressByQuestion,
  hasActiveSearchOrConfidenceFilter,
  onSelectQuestion,
}: QuestionSidebarProps) {
  const [expandedParents, setExpandedParents] = useState<
    Record<string, boolean>
  >({});

  // Group filtered questions under their parent main question
  const groups: SidebarGroup[] = [];
  const groupMap = new Map<string, SidebarGroup>();

  for (const q of questions) {
    if (!q.isFollowUp) {
      let group = groupMap.get(q.id);
      if (!group) {
        group = { primaryId: q.id, primary: q, followUps: [] };
        groupMap.set(q.id, group);
        groups.push(group);
      } else {
        group.primary = q;
      }
    } else {
      const parentId = q.parentQuestionId ?? q.id;
      let group = groupMap.get(parentId);
      if (!group) {
        const parentQuestion = allQuestions.find((item) => item.id === parentId);
        group = {
          primaryId: parentId,
          primary: parentQuestion,
          followUps: [],
        };
        groupMap.set(parentId, group);
        groups.push(group);
      }
      group.followUps.push(q);
    }
  }

  const activeQuestion = allQuestions.find((q) => q.id === activeQuestionId);
  const activeParentId = activeQuestion?.isFollowUp
    ? activeQuestion.parentQuestionId
    : undefined;

  function toggleParent(parentId: string) {
    setExpandedParents((prev) => ({
      ...prev,
      [parentId]: !prev[parentId],
    }));
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-2.5 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between px-2 pt-1">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Questions ({questions.length})
        </span>
      </div>

      {groups.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          No questions match your current filters.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {groups.map((group) => {
            const hasFollowUps = group.followUps.length > 0;
            const isAutoExpanded =
              hasActiveSearchOrConfidenceFilter ||
              activeParentId === group.primaryId;
            const isExpanded =
              expandedParents[group.primaryId] ?? isAutoExpanded;

            return (
              <li key={group.primaryId} className="space-y-1">
                {group.primary ? (
                  <QuestionItemButton
                    question={group.primary}
                    isSelected={activeQuestionId === group.primary.id}
                    progress={progressByQuestion[group.primary.id]}
                    onSelect={() => onSelectQuestion(group.primary!.id)}
                  />
                ) : null}

                {hasFollowUps ? (
                  <div className="px-2">
                    <button
                      type="button"
                      onClick={() => toggleParent(group.primaryId)}
                      aria-expanded={isExpanded}
                      className="inline-flex min-h-8 w-full items-center justify-between rounded-lg bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-200/70 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 text-indigo-500" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 text-indigo-500" />
                        )}
                        <span>
                          {group.followUps.length} follow-up question
                          {group.followUps.length === 1 ? "" : "s"}
                        </span>
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                        {isExpanded ? "Hide" : "Show"}
                      </span>
                    </button>

                    {isExpanded ? (
                      <ul className="mt-1.5 space-y-1 border-l-2 border-indigo-200 pl-2 dark:border-indigo-900">
                        {group.followUps.map((followUp) => (
                          <li key={followUp.id}>
                            <QuestionItemButton
                              question={followUp}
                              compact={true}
                              isSelected={activeQuestionId === followUp.id}
                              progress={progressByQuestion[followUp.id]}
                              onSelect={() => onSelectQuestion(followUp.id)}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
