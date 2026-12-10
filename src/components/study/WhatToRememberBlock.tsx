import { AlertTriangle, CheckCircle2, KeyRound, ListChecks } from "lucide-react";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import type { NormalizedQuestion } from "@/types/study-guide";

interface WhatToRememberBlockProps {
  question: NormalizedQuestion;
  defaultOpen?: boolean;
}

export function WhatToRememberBlock({
  question,
  defaultOpen = true,
}: WhatToRememberBlockProps) {
  const hasAnyDetails =
    Boolean(question.importantHonestyNote) ||
    Boolean(question.starBreakdown) ||
    question.process.length > 0 ||
    question.whatTheyAssess.length > 0 ||
    question.keyTerms.length > 0;

  if (!hasAnyDetails) return null;

  return (
    <div className="space-y-3">
      {question.importantHonestyNote ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div>
            <p className="font-semibold">Honesty Reminder</p>
            <p className="mt-0.5 leading-relaxed">
              {question.importantHonestyNote}
            </p>
          </div>
        </div>
      ) : null}

      {question.starBreakdown ? (
        <CollapsibleSection
          title="STAR Breakdown"
          subtitle="Situation, Task, Action, and Result structure"
          defaultOpen={defaultOpen}
        >
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {(
              [
                ["Situation", question.starBreakdown.situation],
                ["Task", question.starBreakdown.task],
                ["Action", question.starBreakdown.action],
                ["Result", question.starBreakdown.result],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <dt className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {label}
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </CollapsibleSection>
      ) : null}

      {question.process.length > 0 ? (
        <CollapsibleSection
          title="Recommended Process"
          subtitle={`${question.process.length} workflow steps`}
          defaultOpen={defaultOpen}
        >
          <ol className="space-y-2">
            {question.process.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </CollapsibleSection>
      ) : null}

      {question.whatTheyAssess.length > 0 ? (
        <CollapsibleSection
          title="What Interviewers Assess"
          subtitle={`${question.whatTheyAssess.length} evaluation criteria`}
          defaultOpen={false}
        >
          <ul className="space-y-1.5">
            {question.whatTheyAssess.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      ) : null}

      {question.keyTerms.length > 0 ? (
        <CollapsibleSection
          title="Key Terms to Remember"
          subtitle={`${question.keyTerms.length} concepts`}
          defaultOpen={false}
        >
          <dl className="grid gap-2.5 sm:grid-cols-2">
            {question.keyTerms.map((item) => (
              <div
                key={item.term}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <dt className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  <KeyRound className="h-3.5 w-3.5 text-indigo-500" />
                  {item.term}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.meaning}
                </dd>
              </div>
            ))}
          </dl>
        </CollapsibleSection>
      ) : null}

      {!question.starBreakdown &&
      question.process.length === 0 &&
      question.whatTheyAssess.length === 0 &&
      question.keyTerms.length === 0 ? (
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ListChecks className="h-4 w-4" />
          <span>Compare your core points with the suggested answer above.</span>
        </div>
      ) : null}
    </div>
  );
}
