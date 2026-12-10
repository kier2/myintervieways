"use client";

import {
  AlertTriangle,
  CheckSquare,
  ExternalLink,
  HelpCircle,
  Square,
  UserCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { CollapsibleSection } from "@/components/ui/CollapsibleSection";
import { Drawer } from "@/components/ui/Drawer";
import type { StudyGuideDocument } from "@/types/study-guide";

interface ReferenceGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  guide: StudyGuideDocument;
  checklistCompleted: Record<number, boolean>;
  onToggleChecklist: (index: number) => void;
}

export function ReferenceGuideDrawer({
  open,
  onClose,
  guide,
  checklistCompleted,
  onToggleChecklist,
}: ReferenceGuideDrawerProps) {
  const completedCount = guide.studyChecklist.filter(
    (_, idx) => checklistCompleted[idx]
  ).length;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Study Guide, Checklist & Profile"
      subtitle={`${guide.role} • v${guide.version}`}
    >
      <div className="space-y-4">
        {/* Last Reminder Banner */}
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-3.5 text-xs leading-relaxed text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200">
          <p className="font-bold">Core Reminder</p>
          <p className="mt-1">{guide.lastReminder}</p>
        </div>

        {/* Interactive Study Checklist */}
        <CollapsibleSection
          title="Study Checklist"
          subtitle={`${completedCount} of ${guide.studyChecklist.length} completed`}
          defaultOpen={true}
          badge={
            <Badge variant={completedCount === guide.studyChecklist.length ? "success" : "primary"}>
              {completedCount}/{guide.studyChecklist.length}
            </Badge>
          }
        >
          <ul className="space-y-2">
            {guide.studyChecklist.map((item, idx) => {
              const checked = Boolean(checklistCompleted[idx]);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(idx)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-colors ${
                      checked
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 line-through dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className="leading-relaxed">{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </CollapsibleSection>

        {/* Answer Frameworks */}
        <CollapsibleSection
          title="Answer Frameworks (STAR & Workflow)"
          subtitle="How to structure behavioral vs technical answers"
          defaultOpen={false}
        >
          <div className="space-y-3">
            {guide.answerFrameworks.map((framework) => (
              <div
                key={framework.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {framework.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Use for: {framework.useFor}
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {framework.steps.map((step, idx) =>
                    typeof step === "string" ? (
                      <li key={idx}>
                        {idx + 1}. {step}
                      </li>
                    ) : (
                      <li key={step.label}>
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                          {step.label}:
                        </span>{" "}
                        {step.description}
                      </li>
                    )
                  )}
                </ul>
                <p className="mt-2.5 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                  Tip: {framework.tip}
                </p>
              </div>
            ))}
          </div>
        </CollapsibleSection>

        {/* Study Method & Honesty Rules */}
        <CollapsibleSection
          title="Study Method & Honesty Rules"
          subtitle="Boundaries to keep answers natural and accurate"
          defaultOpen={false}
        >
          <dl className="space-y-2.5 text-xs">
            {(
              [
                ["Behavioral Questions", guide.studyMethod.behavioralQuestions],
                ["Workflow Questions", guide.studyMethod.workflowQuestions],
                ["Answer Style", guide.studyMethod.answerStyle],
                ["Honesty Rule", guide.studyMethod.honestyRule],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
              >
                <dt className="font-bold text-slate-900 dark:text-slate-100">
                  {label}
                </dt>
                <dd className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </CollapsibleSection>

        {/* Candidate Profile */}
        <CollapsibleSection
          title="Your Candidate Profile & Honest Gaps"
          subtitle="Verified background & platforms used"
          badge={<UserCheck className="h-3.5 w-3.5 text-indigo-500" />}
          defaultOpen={false}
        >
          <div className="space-y-3 text-xs">
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              <span className="font-semibold">Experience:</span>{" "}
              {guide.candidateProfile.experience}
            </p>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Platforms Used:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {guide.candidateProfile.platformsUsed.map((platform) => (
                  <Badge key={platform} variant="default">
                    {platform}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Strengths:
              </p>
              <ul className="mt-1 space-y-1 text-slate-600 dark:text-slate-400">
                {guide.candidateProfile.strengths.map((item, idx) => (
                  <li key={idx}>• {item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/30">
              <p className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                Honest Gaps (Never Overclaim):
              </p>
              <ul className="mt-1.5 space-y-1 text-amber-900/90 dark:text-amber-200/90">
                {guide.candidateProfile.honestGaps.map((gap, idx) => (
                  <li key={idx}>• {gap}</li>
                ))}
              </ul>
            </div>
            <a
              href={guide.candidateProfile.portfolio}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>Portfolio: {guide.candidateProfile.portfolio}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </CollapsibleSection>

        {/* Questions to Ask Client */}
        <CollapsibleSection
          title="Questions to Ask the Client"
          subtitle={`${guide.questionsToAskClient.length} thoughtful closing questions`}
          badge={<HelpCircle className="h-3.5 w-3.5 text-indigo-500" />}
          defaultOpen={false}
        >
          <ul className="space-y-2 text-xs">
            {guide.questionsToAskClient.map((item, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-3 leading-relaxed dark:border-slate-800 dark:bg-slate-950"
              >
                {item}
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      </div>
    </Drawer>
  );
}
