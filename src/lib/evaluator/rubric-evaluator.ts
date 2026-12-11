import type {
  AnswerEvaluation,
  DimensionEvaluation,
  NormalizedQuestion,
  StudyMethod,
} from "@/types/study-guide";

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "with", "this", "from", "would", "could",
  "should", "about", "into", "when", "what", "which", "where", "there",
  "their", "they", "them", "then", "than", "have", "has", "had", "been",
  "were", "was", "are", "is", "be", "to", "of", "in", "on", "at", "by",
  "as", "or", "an", "a", "it", "its", "if", "so", "not", "no", "can",
  "will", "also", "such", "like", "make", "sure", "more", "most", "only",
  "use", "used", "using", "need", "needed", "needs", "how", "why", "who",
  "you", "your", "my", "me", "i", "we", "our", "do", "does", "did", "all",
  "other", "some", "any", "each", "before", "after", "while", "during",
  "without", "instead", "rather", "first", "next", "finally", "one", "two",
]);

const CONCEPT_SYNONYMS: Record<string, string[]> = {
  acf: ["acf", "advanced custom fields", "custom fields", "relationship field"],
  "template part": ["template part", "template parts", "reusable section", "reusable component", "partial"],
  "page template": ["page template", "page templates", "theme template", "template hierarchy"],
  responsive: ["responsive", "mobile", "tablet", "breakpoint", "breakpoints", "flexbox", "grid", "screen size"],
  "core web vitals": ["core web vitals", "cwv", "lcp", "cls", "inp", "layout shift", "performance", "speed"],
  "image optimization": ["optimize image", "image optimization", "image size", "webp", "compress", "lazy load"],
  "code bloat": ["bloat", "unnecessary plugin", "unnecessary script", "unused", "lightweight", "only where needed"],
  "backup": ["backup", "backups", "snapshot", "verified backup"],
  "staging": ["staging", "temporary url", "hosts file", "hosts-file", "test environment"],
  "dns": ["dns", "a record", "cname", "ttl", "nameserver", "nameservers", "propagation"],
  "email continuity": ["mx", "spf", "dkim", "dmarc", "email", "mail record", "smtp"],
  "cloudflare": ["cloudflare", "cdn", "proxy", "waf"],
  "ssl": ["ssl", "tls", "full strict", "full (strict)", "certificate", "https", "handshake"],
  "cache bypass": ["bypass", "wp-admin", "cart", "checkout", "account", "login", "logged-in", "dynamic"],
  "rollback": ["rollback", "roll back", "old host", "old hosting", "revert"],
  "final sync": ["final sync", "synchronization", "read-only", "maintenance window", "delta", "new orders"],
  "sanitize": ["sanitize", "sanitizing", "validate", "validation"],
  "escape": ["escape", "escaping", "esc_html", "esc_attr"],
  "nonce": ["nonce", "csrf"],
  "capability": ["capability", "capabilities", "permission", "permissions", "current_user_can"],
  "prepared statement": ["prepared", "prepare", "$wpdb", "sql injection"],
  "wp_query": ["wp_query", "query", "pagination", "custom post type", "cpt"],
  "technical seo": ["seo", "meta", "heading", "redirect", "canonical", "sitemap", "robots", "indexing"],
  "usability": ["usability", "user experience", "ux", "layout", "design", "readable"],
  "ttfb": ["ttfb", "time to first byte", "server response", "response time"],
  "caching": ["cache", "caching", "page cache", "browser cache", "cdn"],
  "lcp": ["lcp", "largest contentful paint", "loading"],
  "inp": ["inp", "interaction to next paint", "responsiveness"],
  "cls": ["cls", "cumulative layout shift", "layout shift"],
  "network tab": ["network tab", "devtools", "developer tools", "requests", "waterfall"],
  "waterfall": ["waterfall", "timeline", "request timing"],
  "database query": ["database", "query", "queries", "wpdb", "sql"],
  "third-party request": ["third-party", "external api", "external script", "embed"],
  "php fatal error": ["fatal error", "php error", "critical error", "white screen"],
  "error logs": ["error log", "error logs", "debug.log", "php log", "debug log"],
  "wp_debug": ["wp_debug", "debug mode", "wp-config"],
  "php memory limit": ["memory limit", "memory_limit", "exhausted"],
  "sftp": ["sftp", "ftp", "file manager", "rename"],
  "recovery mode": ["recovery mode", "recovery email"],
  "redirect loop": ["redirect loop", "too many redirects", "redirect chain"],
  "wordpress address": ["wordpress address", "site address", "wp_home", "wp_siteurl", "settings > general"],
  ".htaccess": [".htaccess", "rewrite rules"],
};

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function tokenizeWords(text: string): string[] {
  return normalizeText(text)
    .replace(/[^a-z0-9$_-]+/g, " ")
    .split(" ")
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function containsAnyPhrase(normalized: string, phrases: string[]): boolean {
  return phrases.some((phrase) => normalized.includes(phrase.toLowerCase()));
}

function extractKeyPoints(question: NormalizedQuestion): string[] {
  const points: string[] = [];

  for (const term of question.keyTerms) {
    points.push(term.term);
  }
  for (const assess of question.whatTheyAssess) {
    points.push(assess);
  }
  for (const step of question.process) {
    points.push(step);
  }

  if (points.length === 0 && question.suggestedAnswer) {
    // Split suggested answer into core clause expectations
    const sentences = question.suggestedAnswer
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 15);
    points.push(...sentences.slice(0, 5));
  }

  return points.slice(0, 10);
}

function isPointCovered(point: string, normalizedAnswer: string): boolean {
  const normPoint = normalizeText(point);

  // Direct concept synonym group check
  for (const [concept, aliases] of Object.entries(CONCEPT_SYNONYMS)) {
    const pointTouchesConcept =
      normPoint.includes(concept) || containsAnyPhrase(normPoint, aliases);
    if (pointTouchesConcept && containsAnyPhrase(normalizedAnswer, aliases)) {
      return true;
    }
  }

  const pointTokens = tokenizeWords(normPoint);
  if (pointTokens.length === 0) return false;

  const answerTokens = new Set(tokenizeWords(normalizedAnswer));
  let matches = 0;
  for (const token of pointTokens) {
    if (
      answerTokens.has(token) ||
      normalizedAnswer.includes(token.slice(0, Math.max(4, token.length - 1)))
    ) {
      matches += 1;
    }
  }

  const threshold = pointTokens.length <= 2 ? 1 : Math.ceil(pointTokens.length * 0.38);
  return matches >= threshold;
}

function checkHonestyRules(
  question: NormalizedQuestion,
  normalizedAnswer: string
): string[] {
  const alerts: string[] = [];
  const hasNegationNearby = (keyword: string): boolean => {
    const idx = normalizedAnswer.indexOf(keyword);
    if (idx === -1) return true;
    const windowStart = Math.max(0, idx - 60);
    const snippet = normalizedAnswer.slice(windowStart, idx + keyword.length + 30);
    return /\b(no |not |haven't|have not|never|didn't|did not|without|limited|haven’t|need to learn|unfamiliar)\b/.test(
      snippet
    );
  };

  if (
    (question.id.includes("cloudways") || normalizedAnswer.includes("cloudways")) &&
    /\b(i have used cloudways|worked with cloudways|years of cloudways|my cloudways projects|handled cloudways)\b/.test(
      normalizedAnswer
    ) &&
    !hasNegationNearby("cloudways")
  ) {
    alerts.push(
      "Honesty check: Avoid claiming direct hands-on Cloudways experience. State clearly that you haven't used Cloudways directly yet, and connect it to AWS EC2, Lightsail, WP Engine, WP Staq, or SiteGround."
    );
  }

  if (
    /\b(built custom themes from scratch|custom theme from scratch|themes from scratch)\b/.test(
      normalizedAnswer
    ) &&
    !hasNegationNearby("scratch")
  ) {
    alerts.push(
      "Honesty check: Do not overstate building custom themes from scratch. Keep your framing grounded in visual references, page builders, template parts, and custom styling/plugins."
    );
  }

  if (
    question.id === "q3-seo-conflict" &&
    /\b(an seo specialist told me|i disagreed with our seo|seo specialist clashed with me|we argued with the seo)\b/.test(
      normalizedAnswer
    ) &&
    !hasNegationNearby("disagreed") &&
    !hasNegationNearby("seo")
  ) {
    alerts.push(
      "Honesty check: A formal disagreement with an SEO specialist hasn't been confirmed in your experience. Be upfront about that and explain how you handled technical SEO implementation and how you would collaborate."
    );
  }

  if (/\bcallrail\b/.test(normalizedAnswer) && !hasNegationNearby("callrail")) {
    alerts.push(
      "Honesty check: You have no CallRail experience — avoid claiming hands-on CallRail work."
    );
  }

  return alerts;
}

function evaluateStarDimension(
  normalizedAnswer: string,
  wordCount: number
): DimensionEvaluation {
  const situationCovered =
    /\b(at |during |when |we had|there was|needed to|project|client|site|team|in my previous|sites at scale)\b/.test(
      normalizedAnswer
    ) && wordCount >= 12;

  const taskCovered =
    /\b(my role|my task|responsible|responsibility|i needed to|goal was|asked to|assigned)\b/.test(
      normalizedAnswer
    );

  const actionCovered =
    /\b(i checked|i built|i created|i investigated|i reviewed|i configured|i migrated|i tested|i learned|i explained|i discussed|i updated|i isolated|i fixed|i followed|i used)\b/.test(
      normalizedAnswer
    );

  const resultCovered =
    /\b(result|helped|improved|learned|resolved|completed|worked|able to|gained|outcome|goal|kept|without losing|reliable|faster)\b/.test(
      normalizedAnswer
    );

  const checks = [
    {
      criterion: "Situation (brief context)",
      covered: situationCovered,
      note: situationCovered
        ? "Context or problem setup is present."
        : "Briefly set the scene (e.g., the project or problem context) in 1–2 sentences.",
    },
    {
      criterion: "Task (your responsibility)",
      covered: taskCovered,
      note: taskCovered
        ? "Your specific responsibility is clear."
        : "State clearly what you personally were responsible for.",
    },
    {
      criterion: "Action (what you personally did)",
      covered: actionCovered,
      note: actionCovered
        ? "Concrete personal actions are described."
        : "Spend most of your answer explaining the exact steps you took using 'I ...'.",
    },
    {
      criterion: "Result (outcome or lesson)",
      covered: resultCovered,
      note: resultCovered
        ? "Outcome, improvement, or takeaway is mentioned."
        : "Finish with the concrete outcome or what you learned without exaggerating.",
    },
  ];

  const coveredCount = checks.filter((c) => c.covered).length;
  const rawScore = Math.max(
    1,
    Math.min(10, Math.round(coveredCount * 2.25 + (wordCount >= 40 ? 1 : 0)))
  );

  return {
    applicable: true,
    label: "STAR Evaluation",
    score: rawScore,
    summary:
      coveredCount === 4
        ? "All four STAR parts are represented."
        : `${coveredCount} of 4 STAR parts clearly detected.`,
    checks,
  };
}

function evaluateWorkflowDimension(
  question: NormalizedQuestion,
  normalizedAnswer: string
): DimensionEvaluation {
  const hasPrep = containsAnyPhrase(normalizedAnswer, [
    "review", "audit", "check", "backup", "plan", "requirements", "inspect", "current",
  ]);
  const hasOrder = containsAnyPhrase(normalizedAnswer, [
    "first", "then", "next", "after", "before", "structure", "build", "transfer", "configure", "step",
  ]);
  const hasTesting = containsAnyPhrase(normalizedAnswer, [
    "test", "verify", "compare", "staging", "temporary url", "hosts", "mobile", "desktop", "core web vitals", "check",
  ]);
  const hasDeployOrRisk = containsAnyPhrase(normalizedAnswer, [
    "deploy", "cutover", "monitor", "rollback", "fallback", "maintenance", "sync", "dns", "live", "logs",
  ]);

  const checks = [
    {
      criterion: "Discovery, audit, or backup first",
      covered: hasPrep,
      note: hasPrep
        ? "Started by checking requirements, design, or backups."
        : "Mention reviewing requirements/design or taking verified backups before changing anything.",
    },
    {
      criterion: "Clear step-by-step order of work",
      covered: hasOrder,
      note: hasOrder
        ? "Logical sequence of implementation steps is clear."
        : "Use clear sequence markers ('First...', 'Then...', 'Before cutover...') so the interviewer can follow easily.",
    },
    {
      criterion: "Testing & validation before go-live",
      covered: hasTesting,
      note: hasTesting
        ? "Included verification or testing steps."
        : "Explicitly describe how you test (desktop/mobile, staging/hosts file, forms/checkout, Core Web Vitals).",
    },
    {
      criterion: "Deployment, monitoring, or rollback",
      covered: hasDeployOrRisk,
      note: hasDeployOrRisk
        ? "Addressed safe rollout, monitoring, or risk control."
        : question.id.includes("migration")
          ? "Add post-cutover monitoring and keeping the old host ready as a rollback plan."
          : "Close with final pre-deployment checks or production verification.",
    },
  ];

  const coveredCount = checks.filter((c) => c.covered).length;
  const rawScore = Math.max(1, Math.min(10, Math.round(coveredCount * 2.5)));

  return {
    applicable: true,
    label: "Workflow Evaluation",
    score: rawScore,
    summary:
      coveredCount === 4
        ? "Strong end-to-end process flow from prep to verification."
        : `${coveredCount} of 4 workflow stages covered.`,
    checks,
  };
}

function buildNaturalSpokenAnswer(question: NormalizedQuestion): string {
  if (question.spokenAnswer) {
    return question.spokenAnswer;
  }
  return question.suggestedAnswer;
}

export function evaluateAnswerLocally(
  question: NormalizedQuestion,
  userAnswer: string,
  studyMethod?: StudyMethod
): AnswerEvaluation {
  const trimmed = userAnswer.trim();
  const normalized = normalizeText(trimmed);
  const words = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const sentenceCount = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  const keyPoints = extractKeyPoints(question);
  const matchedKeyPoints: string[] = [];
  const missingKeyPoints: string[] = [];

  for (const point of keyPoints) {
    if (isPointCovered(point, normalized)) {
      matchedKeyPoints.push(point);
    } else {
      missingKeyPoints.push(point);
    }
  }

  const keyCoverageRatio =
    keyPoints.length > 0
      ? matchedKeyPoints.length / keyPoints.length
      : Math.min(1, wordCount / 40);

  const isBehavioral =
    question.type === "behavioral" ||
    question.type === "star-story" ||
    Boolean(question.starBreakdown);

  const isWorkflow =
    question.type === "workflow" || question.process.length > 0;

  const starEvaluation = isBehavioral
    ? evaluateStarDimension(normalized, wordCount)
    : undefined;

  const workflowEvaluation = isWorkflow
    ? evaluateWorkflowDimension(question, normalized)
    : undefined;

  const honestyAlerts = checkHonestyRules(question, normalized);

  // Compute honest 1-10 score
  let depthScore = 0;
  const idealMinWords = question.type === "concept" || question.isFollowUp ? 25 : 55;
  if (wordCount >= idealMinWords) {
    depthScore = 1.5;
  } else if (wordCount >= Math.floor(idealMinWords * 0.55)) {
    depthScore = 1.0;
  } else if (wordCount >= 12) {
    depthScore = 0.5;
  }

  const structureScore = starEvaluation
    ? (starEvaluation.score / 10) * 3.0
    : workflowEvaluation
      ? (workflowEvaluation.score / 10) * 3.0
      : sentenceCount >= 2
        ? 2.2
        : 1.2;

  const contentScore = keyCoverageRatio * 5.0;
  const honestyPenalty = honestyAlerts.length * 1.5;

  let rawScore = Math.round(
    1 + contentScore + structureScore + depthScore - honestyPenalty
  );

  // Strict honesty ceiling for very short answers
  if (wordCount < 8) {
    rawScore = Math.min(rawScore, 2);
  } else if (wordCount < 18 && !question.isFollowUp && question.type !== "concept") {
    rawScore = Math.min(rawScore, 4);
  }

  const score = Math.max(1, Math.min(10, rawScore));

  // Build "What you did well"
  const whatYouDidWell: string[] = [];
  if (matchedKeyPoints.length > 0) {
    whatYouDidWell.push(
      `Covered ${matchedKeyPoints.length} of ${keyPoints.length} core concepts (${matchedKeyPoints.slice(0, 3).join("; ")}).`
    );
  }
  if (starEvaluation && starEvaluation.score >= 7) {
    whatYouDidWell.push("Followed the STAR structure clearly with personal ownership.");
  }
  if (workflowEvaluation && workflowEvaluation.score >= 7) {
    whatYouDidWell.push("Explained your technical workflow in a logical step-by-step order.");
  }
  if (wordCount >= idealMinWords && wordCount <= 220) {
    whatYouDidWell.push("Good spoken length — detailed enough without rambling.");
  }
  if (honestyAlerts.length === 0 && wordCount >= 12) {
    whatYouDidWell.push("Stayed honest and grounded without overclaiming unfamiliar tools.");
  }
  if (whatYouDidWell.length === 0) {
    whatYouDidWell.push("You put an initial answer into your own words instead of skipping straight to the solution.");
  }

  // Build "What needs improvement"
  const whatNeedsImprovement: string[] = [];
  if (wordCount < idealMinWords) {
    whatNeedsImprovement.push(
      `Answer is quite brief (${wordCount} words). Aim for around ${idealMinWords}–140 words so you explain the why behind your steps.`
    );
  } else if (wordCount > 260) {
    whatNeedsImprovement.push(
      `Answer is a bit long (${wordCount} words) for a live spoken response. Trim repetition so the key points land faster.`
    );
  }
  if (missingKeyPoints.length > 0) {
    whatNeedsImprovement.push(
      `Missed ${missingKeyPoints.length} key point${missingKeyPoints.length > 1 ? "s" : ""} expected for this question.`
    );
  }
  if (starEvaluation) {
    const missedStar = starEvaluation.checks.filter((c) => !c.covered);
    for (const item of missedStar) {
      whatNeedsImprovement.push(`STAR gap — ${item.criterion}: ${item.note}`);
    }
  }
  if (workflowEvaluation) {
    const missedFlow = workflowEvaluation.checks.filter((c) => !c.covered);
    for (const item of missedFlow) {
      whatNeedsImprovement.push(`Workflow gap — ${item.criterion}: ${item.note}`);
    }
  }
  for (const alert of honestyAlerts) {
    whatNeedsImprovement.push(alert);
  }
  if (whatNeedsImprovement.length === 0) {
    whatNeedsImprovement.push("Minor polish: practice saying it out loud smoothly so it sounds conversational rather than rehearsed.");
  }

  // Build "Specific suggestions to improve"
  const specificSuggestions: string[] = [];
  if (missingKeyPoints.length > 0) {
    specificSuggestions.push(
      `Work these points into your next attempt: ${missingKeyPoints.slice(0, 4).join(" • ")}.`
    );
  }
  if (question.importantHonestyNote) {
    specificSuggestions.push(`Remember: ${question.importantHonestyNote}`);
  }
  if (studyMethod?.answerStyle) {
    specificSuggestions.push(`Delivery tip: ${studyMethod.answerStyle}`);
  }
  if (question.keyTerms.length > 0) {
    const missingTerms = question.keyTerms
      .filter((t) => !isPointCovered(t.term, normalized))
      .map((t) => t.term);
    if (missingTerms.length > 0) {
      specificSuggestions.push(
        `Use exact terminology naturally where helpful: ${missingTerms.join(", ")}.`
      );
    }
  }
  if (specificSuggestions.length === 0) {
    specificSuggestions.push(
      "Try a second pass speaking aloud without looking at your notes, keeping sentences short and direct."
    );
  }

  return {
    score,
    source: "local-rubric",
    whatYouDidWell,
    whatNeedsImprovement,
    specificSuggestions,
    naturalSpokenAnswer: buildNaturalSpokenAnswer(question),
    starEvaluation,
    workflowEvaluation,
    honestyAlerts,
    matchedKeyPoints,
    missingKeyPoints,
  };
}
