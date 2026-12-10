import { JsonStudyGuideRepository } from "@/lib/repositories/json-study-guide.repository";
import { LocalStoragePracticeProgressRepository } from "@/lib/repositories/local-storage-progress.repository";
import type {
  PracticeProgressRepository,
  StudyGuideRepository,
} from "@/lib/repositories/interfaces";

/**
 * Central repository factory.
 * To migrate to Firebase later, swap these implementations for
 * FirestoreStudyGuideRepository and FirestorePracticeProgressRepository.
 */
export const studyGuideRepository: StudyGuideRepository =
  new JsonStudyGuideRepository();

export const practiceProgressRepository: PracticeProgressRepository =
  new LocalStoragePracticeProgressRepository();
