import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  MessageSquareQuote,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import { ScorePill } from "@/components/ui/ScorePill";
import type { AnswerEvaluation, DimensionEvaluation } from "@/types/study-guide";

function DimensionCard({ dimension }: { dimension: DimensionEvaluation }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {dimension.label}
        </p>
        <ScorePill score={dimension.score} size="sm" />
      </div>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {dimension.summary}
      </p>
      <ul className="mt-3 space-y-2">
        {dimension.checks.map((check) => (
          <li key={check.criterion} className="flex items-start gap-2 text-xs">
            {check.covered ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
            )}
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {check.criterion}
              </span>
              <p className="text-slate-600 dark:text-slate-400">{check.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface EvaluationPanelProps {
  evaluation: AnswerEvaluation;
}

export function EvaluationPanel({ evaluation }: EvaluationPanelProps) {
  const sourceLabel =
    evaluation.source === "ai-gemini"
      ? "Gemini AI Coach"
      : evaluation.source === "ai-openai"
        ? "OpenAI Coach"
        : "Offline Rubric Coach";

  return (
    <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Honest Answer Coaching
            </h3>
            <Badge variant="primary">
              <Sparkles className="h-3 w-3" />
              {sourceLabel}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Scored honestly against key points, structure, clarity, and honesty rules.
          </p>
        </div>
        <ScorePill score={evaluation.score} label="Score" />
      </div>

      {evaluation.honestyAlerts.length > 0 ? (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-900 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>Honesty Rule Alert</span>
          </div>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed">
            {evaluation.honestyAlerts.map((alert, idx) => (
              <li key={idx}>• {alert}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-white p-3.5 dark:border-emerald-900/50 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>What You Did Well</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {evaluation.whatYouDidWell.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-200 bg-white p-3.5 dark:border-amber-900/50 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>What Needs Improvement</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {evaluation.whatNeedsImprovement.map((item, idx) => (
              <li key={idx}>• {item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          <Lightbulb className="h-4 w-4 shrink-0" />
          <span>Specific Suggestions to Improve</span>
        </div>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {evaluation.specificSuggestions.map((item, idx) => (
            <li key={idx}>• {item}</li>
          ))}
        </ul>
      </div>

      {evaluation.starEvaluation ? (
        <DimensionCard dimension={evaluation.starEvaluation} />
      ) : null}
      {evaluation.workflowEvaluation ? (
        <DimensionCard dimension={evaluation.workflowEvaluation} />
      ) : null}

      <CollapsibleSection
        title="Corrected, Natural Spoken Answer"
        subtitle="Practice saying this in simple, conversational English"
        defaultOpen={false}
        badge={<MessageSquareQuote className="h-3.5 w-3.5 text-indigo-500" />}
      >
        <p className="leading-relaxed text-slate-800 dark:text-slate-200">
          {evaluation.naturalSpokenAnswer}
        </p>
      </CollapsibleSection>
    </div>
  );
}
