import { practiceProgressRepository } from "@/lib/repositories";
import {
  createEmptySnapshot,
  loadAISettings,
  saveAISettings,
} from "@/lib/repositories/local-storage-progress.repository";
import type {
  AISettings,
  PracticeAttempt,
  SelfAssessmentLevel,
  StoredProgressSnapshot,
} from "@/types/study-guide";

const SERVER_SNAPSHOT: StoredProgressSnapshot = createEmptySnapshot();
const SERVER_AI_SETTINGS: AISettings = { provider: "offline", apiKey: "" };

const listeners = new Set<() => void>();
let cachedSnapshot: StoredProgressSnapshot | null = null;
let cachedAISettings: AISettings | null = null;

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

export const progressStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getSnapshot(): StoredProgressSnapshot {
    if (typeof window === "undefined") return SERVER_SNAPSHOT;
    if (!cachedSnapshot) {
      cachedSnapshot = practiceProgressRepository.loadSnapshot();
    }
    return cachedSnapshot;
  },

  getServerSnapshot(): StoredProgressSnapshot {
    return SERVER_SNAPSHOT;
  },

  getAISettingsSnapshot(): AISettings {
    if (typeof window === "undefined") return SERVER_AI_SETTINGS;
    if (!cachedAISettings) {
      cachedAISettings = loadAISettings();
    }
    return cachedAISettings;
  },

  getServerAISettings(): AISettings {
    return SERVER_AI_SETTINGS;
  },

  saveAttempt(attempt: PracticeAttempt) {
    practiceProgressRepository.savePracticeAttempt(attempt);
    cachedSnapshot = practiceProgressRepository.loadSnapshot();
    notify();
  },

  updateSelfAssessment(
    questionId: string,
    attemptId: string,
    level: SelfAssessmentLevel
  ) {
    practiceProgressRepository.updateSelfAssessment(
      questionId,
      attemptId,
      level
    );
    cachedSnapshot = practiceProgressRepository.loadSnapshot();
    notify();
  },

  resetActivePractice(questionId: string) {
    practiceProgressRepository.resetActivePractice(questionId);
    cachedSnapshot = practiceProgressRepository.loadSnapshot();
    notify();
  },

  toggleChecklistItem(index: number) {
    practiceProgressRepository.toggleChecklistItem(index);
    cachedSnapshot = practiceProgressRepository.loadSnapshot();
    notify();
  },

  importSnapshot(rawJson: string) {
    cachedSnapshot = practiceProgressRepository.importSnapshot(rawJson);
    notify();
  },

  clearAll() {
    cachedSnapshot = practiceProgressRepository.clearAllProgress();
    notify();
  },

  updateAISettings(next: AISettings) {
    saveAISettings(next);
    cachedAISettings = next;
    notify();
  },
};
