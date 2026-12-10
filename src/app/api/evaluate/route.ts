import { NextResponse } from "next/server";
import { evaluateAnswerLocally } from "@/lib/evaluator/rubric-evaluator";
import type {
  AnswerEvaluation,
  CandidateProfile,
  NormalizedQuestion,
  StudyMethod,
} from "@/types/study-guide";

interface EvaluateRequestBody {
  question: NormalizedQuestion;
  userAnswer: string;
  studyMethod?: StudyMethod;
  candidateProfile?: CandidateProfile;
  provider?: "offline" | "gemini" | "openai";
  apiKey?: string;
  model?: string;
}

function buildEvaluatorPrompt(body: EvaluateRequestBody): string {
  const { question, userAnswer, studyMethod, candidateProfile } = body;
  return `You are an honest, supportive technical interview coach evaluating a WordPress Developer candidate's spoken-style practice answer.

Return ONLY valid JSON matching this exact shape (no markdown fences):
{
  "score": number (integer 1 to 10, be honest and strict on missing core steps or vague answers),
  "whatYouDidWell": string[],
  "whatNeedsImprovement": string[],
  "specificSuggestions": string[],
  "naturalSpokenAnswer": string (a natural, simple-English spoken answer matching the candidate's real background and honesty rules),
  "starEvaluation": { "applicable": boolean, "label": "STAR Evaluation", "score": number, "summary": string, "checks": [{ "criterion": string, "covered": boolean, "note": string }] } | null,
  "workflowEvaluation": { "applicable": boolean, "label": "Workflow Evaluation", "score": number, "summary": string, "checks": [{ "criterion": string, "covered": boolean, "note": string }] } | null,
  "honestyAlerts": string[],
  "matchedKeyPoints": string[],
  "missingKeyPoints": string[]
}

Candidate background:
- Experience: ${candidateProfile?.experience ?? "Around 6 years of WordPress development at Sites at Scale."}
- Platforms used: ${(candidateProfile?.platformsUsed ?? []).join(", ")}
- Honest gaps (NEVER allow the candidate to overclaim these): ${(candidateProfile?.honestGaps ?? []).join(" | ")}
- Study method & honesty rule: ${studyMethod?.honestyRule ?? ""} | ${studyMethod?.answerStyle ?? ""}

Question (${question.type}): ${question.question}
Reference suggested answer: ${question.suggestedAnswer}
${question.process.length ? `Expected workflow steps: ${question.process.join(" -> ")}` : ""}
${question.starBreakdown ? `Expected STAR breakdown: ${JSON.stringify(question.starBreakdown)}` : ""}
${question.importantHonestyNote ? `Important honesty note: ${question.importantHonestyNote}` : ""}

Candidate's submitted answer:
"""
${userAnswer}
"""`;
}

async function callGemini(
  apiKey: string,
  prompt: string,
  model = "gemini-2.5-flash"
): Promise<AnswerEvaluation | null> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const text: string | undefined =
    data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  const parsed = JSON.parse(text) as Omit<AnswerEvaluation, "source">;
  return {
    ...parsed,
    score: Math.max(1, Math.min(10, Math.round(parsed.score))),
    starEvaluation: parsed.starEvaluation ?? undefined,
    workflowEvaluation: parsed.workflowEvaluation ?? undefined,
    source: "ai-gemini",
  };
}

async function callOpenAI(
  apiKey: string,
  prompt: string,
  model = "gpt-4o-mini"
): Promise<AnswerEvaluation | null> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You return strict JSON interview evaluations.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const text: string | undefined = data?.choices?.[0]?.message?.content;
  if (!text) return null;

  const parsed = JSON.parse(text) as Omit<AnswerEvaluation, "source">;
  return {
    ...parsed,
    score: Math.max(1, Math.min(10, Math.round(parsed.score))),
    starEvaluation: parsed.starEvaluation ?? undefined,
    workflowEvaluation: parsed.workflowEvaluation ?? undefined,
    source: "ai-openai",
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as EvaluateRequestBody;
    if (!body?.question || !body?.userAnswer?.trim()) {
      return NextResponse.json(
        { error: "Question and non-empty answer are required." },
        { status: 400 }
      );
    }

    const provider = body.provider ?? "offline";
    const prompt = buildEvaluatorPrompt(body);

    if (provider === "gemini") {
      const key = body.apiKey?.trim() || process.env.GEMINI_API_KEY;
      if (key) {
        try {
          const aiResult = await callGemini(key, prompt, body.model || undefined);
          if (aiResult) return NextResponse.json(aiResult);
        } catch {
          // Fall back cleanly to local rubric
        }
      }
    }

    if (provider === "openai") {
      const key = body.apiKey?.trim() || process.env.OPENAI_API_KEY;
      if (key) {
        try {
          const aiResult = await callOpenAI(key, prompt, body.model || undefined);
          if (aiResult) return NextResponse.json(aiResult);
        } catch {
          // Fall back cleanly to local rubric
        }
      }
    }

    const fallback = evaluateAnswerLocally(
      body.question,
      body.userAnswer,
      body.studyMethod
    );
    return NextResponse.json(fallback);
  } catch {
    return NextResponse.json(
      { error: "Unable to evaluate answer." },
      { status: 500 }
    );
  }
}
