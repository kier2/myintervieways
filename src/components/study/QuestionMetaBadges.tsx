import { Badge } from "@/components/ui/Badge";
import { ScorePill } from "@/components/ui/ScorePill";
import type {
  NormalizedQuestion,
  QuestionProgress,
  SelfAssessmentLevel,
} from "@/types/study-guide";

const ASSESSMENT_CONFIG: Record<
  SelfAssessmentLevel,
  { label: string; variant: "danger" | "warning" | "success" }
> = {
  needs_improvement: { label: "Needs Improvement", variant: "danger" },
  almost_there: { label: "Almost There", variant: "warning" },
  confident: { label: "Confident", variant: "success" },
};

interface QuestionMetaBadgesProps {
  question: NormalizedQuestion;
  progress?: QuestionProgress;
}

export function QuestionMetaBadges({
  question,
  progress,
}: QuestionMetaBadgesProps) {
  const assessment = progress?.latestSelfAssessment
    ? ASSESSMENT_CONFIG[progress.latestSelfAssessment]
    : null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {question.priority === "highest" ? (
        <Badge variant="danger">Top Priority</Badge>
      ) : null}
      <Badge variant="primary" className="capitalize">
        {question.type.replace("-", " ")}
      </Badge>
      {question.isFollowUp ? <Badge variant="outline">Follow-up</Badge> : null}
      {assessment ? (
        <Badge variant={assessment.variant}>{assessment.label}</Badge>
      ) : null}
      {progress?.bestScore !== undefined ? (
        <ScorePill score={progress.bestScore} label="Best" size="sm" />
      ) : null}
    </div>
  );
}
