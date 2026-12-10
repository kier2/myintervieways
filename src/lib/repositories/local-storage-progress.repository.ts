import type { PracticeProgressRepository } from "@/lib/repositories/interfaces";
import type {
  AISettings,
  PracticeAttempt,
  QuestionProgress,
  SelfAssessmentLevel,
  StoredProgressSnapshot,
} from "@/types/study-guide";

const STORAGE_KEY = "myintervieways_progress_v1";
const AI_SETTINGS_KEY = "myintervieways_ai_settings_v1";
const SCHEMA_VERSION = 1;

export function createEmptySnapshot(): StoredProgressSnapshot {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: "",
    progressByQuestion: {},
    checklistCompleted: {},
  };
}

function createEmptyQuestionProgress(questionId: string): QuestionProgress {
  return {
    questionId,
    isRevealed: false,
    attempts: [],
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export class LocalStoragePracticeProgressRepository
  implements PracticeProgressRepository
{
  loadSnapshot(): StoredProgressSnapshot {
    if (!isBrowser()) {
      return createEmptySnapshot();
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptySnapshot();
      const parsed = JSON.parse(raw) as Partial<StoredProgressSnapshot>;
      return {
        schemaVersion: parsed.schemaVersion ?? SCHEMA_VERSION,
        updatedAt: parsed.updatedAt ?? new Date().toISOString(),
        progressByQuestion: parsed.progressByQuestion ?? {},
        checklistCompleted: parsed.checklistCompleted ?? {},
      };
    } catch {
      return createEmptySnapshot();
    }
  }

  private saveSnapshot(snapshot: StoredProgressSnapshot): StoredProgressSnapshot {
    const updated: StoredProgressSnapshot = {
      ...snapshot,
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };

    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }

    return updated;
  }

  getQuestionProgress(questionId: string): QuestionProgress {
    const snapshot = this.loadSnapshot();
    return (
      snapshot.progressByQuestion[questionId] ??
      createEmptyQuestionProgress(questionId)
    );
  }

  savePracticeAttempt(attempt: PracticeAttempt): QuestionProgress {
    const snapshot = this.loadSnapshot();
    const current =
      snapshot.progressByQuestion[attempt.questionId] ??
      createEmptyQuestionProgress(attempt.questionId);

    const nextAttempts = [attempt, ...current.attempts];
    const bestScore = nextAttempts.reduce(
      (max, item) => Math.max(max, item.evaluation.score),
      0
    );

    const updatedProgress: QuestionProgress = {
      ...current,
      isRevealed: true,
      activeAttemptId: attempt.attemptId,
      bestScore,
      attempts: nextAttempts,
    };

    snapshot.progressByQuestion[attempt.questionId] = updatedProgress;
    this.saveSnapshot(snapshot);
    return updatedProgress;
  }

  updateSelfAssessment(
    questionId: string,
    attemptId: string,
    level: SelfAssessmentLevel
  ): QuestionProgress {
    const snapshot = this.loadSnapshot();
    const current =
      snapshot.progressByQuestion[questionId] ??
      createEmptyQuestionProgress(questionId);

    const updatedAttempts = current.attempts.map((attempt) =>
      attempt.attemptId === attemptId
        ? { ...attempt, selfAssessment: level }
        : attempt
    );

    const updatedProgress: QuestionProgress = {
      ...current,
      latestSelfAssessment: level,
      attempts: updatedAttempts,
    };

    snapshot.progressByQuestion[questionId] = updatedProgress;
    this.saveSnapshot(snapshot);
    return updatedProgress;
  }

  resetActivePractice(questionId: string): QuestionProgress {
    const snapshot = this.loadSnapshot();
    const current =
      snapshot.progressByQuestion[questionId] ??
      createEmptyQuestionProgress(questionId);

    const updatedProgress: QuestionProgress = {
      ...current,
      isRevealed: false,
      activeAttemptId: undefined,
    };

    snapshot.progressByQuestion[questionId] = updatedProgress;
    this.saveSnapshot(snapshot);
    return updatedProgress;
  }

  toggleChecklistItem(index: number): Record<number, boolean> {
    const snapshot = this.loadSnapshot();
    const nextChecklist = {
      ...snapshot.checklistCompleted,
      [index]: !snapshot.checklistCompleted[index],
    };
    this.saveSnapshot({
      ...snapshot,
      checklistCompleted: nextChecklist,
    });
    return nextChecklist;
  }

  exportSnapshot(): string {
    return JSON.stringify(this.loadSnapshot(), null, 2);
  }

  importSnapshot(rawJson: string): StoredProgressSnapshot {
    const parsed = JSON.parse(rawJson) as Partial<StoredProgressSnapshot>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.progressByQuestion !== "object"
    ) {
      throw new Error("Invalid backup JSON format.");
    }

    return this.saveSnapshot({
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      progressByQuestion: parsed.progressByQuestion,
      checklistCompleted: parsed.checklistCompleted ?? {},
    });
  }

  clearAllProgress(): StoredProgressSnapshot {
    return this.saveSnapshot(createEmptySnapshot());
  }
}

export function loadAISettings(): AISettings {
  if (!isBrowser()) {
    return { provider: "offline", apiKey: "" };
  }
  try {
    const raw = window.localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return { provider: "offline", apiKey: "" };
    const parsed = JSON.parse(raw) as Partial<AISettings>;
    return {
      provider: parsed.provider ?? "offline",
      apiKey: parsed.apiKey ?? "",
      model: parsed.model,
    };
  } catch {
    return { provider: "offline", apiKey: "" };
  }
}

export function saveAISettings(settings: AISettings): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
}
