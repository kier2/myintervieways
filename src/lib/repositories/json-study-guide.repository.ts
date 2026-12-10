import rawGuide from "@/data/wordpress_interview_study_guide.json";
import type { StudyGuideRepository } from "@/lib/repositories/interfaces";
import type {
  NormalizedQuestion,
  StudyGuideDocument,
  StudyQuestionRaw,
  StudySectionRaw,
} from "@/types/study-guide";

const studyGuideData = rawGuide as StudyGuideDocument;

function normalizePrimaryQuestion(
  section: StudySectionRaw,
  raw: StudyQuestionRaw
): NormalizedQuestion {
  return {
    id: raw.id,
    sectionId: section.id,
    sectionTitle: section.title,
    priority: raw.priority,
    type: raw.type,
    question: raw.question,
    suggestedAnswer:
      raw.correctedAnswer ?? raw.spokenAnswer ?? raw.answer ?? "",
    spokenAnswer: raw.spokenAnswer,
    whatTheyAssess: raw.whatTheyAssess ?? [],
    importantHonestyNote: raw.importantHonestyNote,
    process: raw.process ?? [],
    keyTerms: raw.keyTerms ?? [],
    starBreakdown: raw.starBreakdown ?? raw.star,
    followUps: raw.followUps ?? [],
    isFollowUp: false,
  };
}

function normalizeFollowUps(
  section: StudySectionRaw,
  parent: StudyQuestionRaw
): NormalizedQuestion[] {
  if (!parent.followUps?.length) return [];

  return parent.followUps.map((followUp) => ({
    id: followUp.id,
    sectionId: section.id,
    sectionTitle: section.title,
    parentQuestionId: parent.id,
    parentQuestionText: parent.question,
    type: "followup",
    question: followUp.question,
    suggestedAnswer: followUp.answer,
    whatTheyAssess: [],
    process: [],
    keyTerms: [],
    followUps: [],
    isFollowUp: true,
  }));
}

export class JsonStudyGuideRepository implements StudyGuideRepository {
  private readonly guide: StudyGuideDocument = studyGuideData;

  getGuide(): StudyGuideDocument {
    return this.guide;
  }

  getAllQuestions(includeFollowUps = true): NormalizedQuestion[] {
    const items: NormalizedQuestion[] = [];
    for (const section of this.guide.sections) {
      for (const q of section.questions) {
        items.push(normalizePrimaryQuestion(section, q));
        if (includeFollowUps) {
          items.push(...normalizeFollowUps(section, q));
        }
      }
    }
    return items;
  }

  getQuestionsBySection(
    sectionId: string,
    includeFollowUps = true
  ): NormalizedQuestion[] {
    return this.getAllQuestions(includeFollowUps).filter(
      (q) => q.sectionId === sectionId
    );
  }

  getQuestionById(questionId: string): NormalizedQuestion | undefined {
    return this.getAllQuestions(true).find((q) => q.id === questionId);
  }
}
