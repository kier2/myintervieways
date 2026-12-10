export type QuestionType =
  | "workflow"
  | "behavioral"
  | "intro"
  | "situational"
  | "motivation"
  | "reflection"
  | "star-story"
  | "concept"
  | "followup";

export type SelfAssessmentLevel =
  | "needs_improvement"
  | "almost_there"
  | "confident";

export type AppMode = "practice" | "study";

export interface KeyTerm {
  term: string;
  meaning: string;
}

export interface StarBreakdown {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export interface FollowUpQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface StudyQuestionRaw {
  id: string;
  priority?: "highest" | "high" | "medium" | "low";
  type: QuestionType;
  question: string;
  whatTheyAssess?: string[];
  importantHonestyNote?: string;
  correctedAnswer?: string;
  answer?: string;
  spokenAnswer?: string;
  process?: string[];
  keyTerms?: KeyTerm[];
  starBreakdown?: StarBreakdown;
  star?: StarBreakdown;
  followUps?: FollowUpQuestion[];
}

export interface StudySectionRaw {
  id: string;
  title: string;
  questions: StudyQuestionRaw[];
}

export interface AnswerFramework {
  id: string;
  name: string;
  useFor: string;
  steps: Array<string | { label: string; description: string }>;
  tip: string;
}

export interface CandidateProfile {
  experience: string;
  strengths: string[];
  platformsUsed: string[];
  honestGaps: string[];
  workStyle: string;
  portfolio: string;
}

export interface StudyMethod {
  behavioralQuestions: string;
  workflowQuestions: string;
  answerStyle: string;
  honestyRule: string;
}

export interface StudyGuideDocument {
  appTitle: string;
  version: string;
  lastUpdated: string;
  role: string;
  purpose: string;
  studyMethod: StudyMethod;
  candidateProfile: CandidateProfile;
  answerFrameworks: AnswerFramework[];
  sections: StudySectionRaw[];
  studyChecklist: string[];
  questionsToAskClient: string[];
  lastReminder: string;
}

/**
 * Normalized question unit used uniformly across Study and Practice views,
 * covering both primary questions and standalone follow-up drills.
 */
export interface NormalizedQuestion {
  id: string;
  sectionId: string;
  sectionTitle: string;
  parentQuestionId?: string;
  parentQuestionText?: string;
  priority?: "highest" | "high" | "medium" | "low";
  type: QuestionType;
  question: string;
  suggestedAnswer: string;
  spokenAnswer?: string;
  whatTheyAssess: string[];
  importantHonestyNote?: string;
  process: string[];
  keyTerms: KeyTerm[];
  starBreakdown?: StarBreakdown;
  followUps: FollowUpQuestion[];
  isFollowUp: boolean;
}

export interface DimensionEvaluation {
  applicable: boolean;
  label: "STAR Evaluation" | "Workflow Evaluation";
  score: number; // 1-10
  summary: string;
  checks: Array<{
    criterion: string;
    covered: boolean;
    note: string;
  }>;
}

export interface AnswerEvaluation {
  score: number; // 1-10 honest rating
  source: "local-rubric" | "ai-gemini" | "ai-openai";
  whatYouDidWell: string[];
  whatNeedsImprovement: string[];
  specificSuggestions: string[];
  naturalSpokenAnswer: string;
  starEvaluation?: DimensionEvaluation;
  workflowEvaluation?: DimensionEvaluation;
  honestyAlerts: string[];
  matchedKeyPoints: string[];
  missingKeyPoints: string[];
}

export interface PracticeAttempt {
  attemptId: string;
  questionId: string;
  submittedAnswer: string;
  createdAt: string;
  evaluation: AnswerEvaluation;
  selfAssessment?: SelfAssessmentLevel;
}

export interface QuestionProgress {
  questionId: string;
  isRevealed: boolean;
  activeAttemptId?: string;
  latestSelfAssessment?: SelfAssessmentLevel;
  bestScore?: number;
  attempts: PracticeAttempt[];
}

export interface AISettings {
  provider: "offline" | "gemini" | "openai";
  apiKey: string;
  model?: string;
}

export interface StoredProgressSnapshot {
  schemaVersion: number;
  updatedAt: string;
  progressByQuestion: Record<string, QuestionProgress>;
  checklistCompleted: Record<number, boolean>;
}
