import type {
  NormalizedQuestion,
  PracticeAttempt,
  QuestionProgress,
  SelfAssessmentLevel,
  StoredProgressSnapshot,
  StudyGuideDocument,
} from "@/types/study-guide";

export interface StudyGuideRepository {
  getGuide(): StudyGuideDocument;
  getAllQuestions(includeFollowUps?: boolean): NormalizedQuestion[];
  getQuestionsBySection(
    sectionId: string,
    includeFollowUps?: boolean
  ): NormalizedQuestion[];
  getQuestionById(questionId: string): NormalizedQuestion | undefined;
}

export interface PracticeProgressRepository {
  loadSnapshot(): StoredProgressSnapshot;
  getQuestionProgress(questionId: string): QuestionProgress;
  savePracticeAttempt(attempt: PracticeAttempt): QuestionProgress;
  updateSelfAssessment(
    questionId: string,
    attemptId: string,
    level: SelfAssessmentLevel
  ): QuestionProgress;
  resetActivePractice(questionId: string): QuestionProgress;
  toggleChecklistItem(index: number): Record<number, boolean>;
  exportSnapshot(): string;
  importSnapshot(rawJson: string): StoredProgressSnapshot;
  clearAllProgress(): StoredProgressSnapshot;
}
