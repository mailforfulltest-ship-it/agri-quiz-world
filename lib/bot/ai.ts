import { getBotConfig } from "./env";
import type { Question, Quiz } from "./types";

type GeneratePaperInput = {
  ownerTelegramId: number;
  exam: string;
  subject?: string;
  questionCount: number;
  language?: "hindi" | "english" | "bilingual";
  difficulty?: "easy" | "medium" | "hard" | "mixed";
};

export async function generateAiQuiz(input: GeneratePaperInput): Promise<Quiz> {
  const now = new Date().toISOString();
  const questions = await generateQuestions(input);
  return {
    id: createId("ai"),
    ownerTelegramId: input.ownerTelegramId,
    title: `${input.exam}${input.subject ? ` - ${input.subject}` : ""} AI Paper`,
    exam: input.exam,
    source: "ai",
    status: "draft",
    questions,
    createdAt: now,
    updatedAt: now,
    metadata: {
      language: input.language || "bilingual",
      difficulty: input.difficulty || "mixed",
      approvalRequired: true
    }
  };
}

async function generateQuestions(input: GeneratePaperInput): Promise<Question[]> {
  const config = getBotConfig();
  if (config.geminiApiKeys.length > 0) {
    return generateWithGemini(config.geminiApiKeys[0], input);
  }
  if (config.openRouterApiKey) {
    return generateWithOpenRouter(config.openRouterApiKey, input);
  }
  return createDemoQuestions(input);
}

async function generateWithGemini(apiKey: string, input: GeneratePaperInput) {
  const prompt = buildPrompt(input);
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.45, responseMimeType: "application/json" }
      })
    }
  );
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
  return parseQuestions(text, input);
}

async function generateWithOpenRouter(apiKey: string, input: GeneratePaperInput) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "google/gemini-flash-1.5",
      messages: [{ role: "user", content: buildPrompt(input) }],
      temperature: 0.45,
      response_format: { type: "json_object" }
    })
  });
  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return parseQuestions(data.choices?.[0]?.message?.content || "[]", input);
}

function buildPrompt(input: GeneratePaperInput) {
  return [
    "Create exam-ready agriculture MCQs as strict JSON.",
    "Return only an array. No markdown.",
    "Each item must have: text, options [{key,text}], correctOption, explanation, subject, topic, difficulty.",
    `Exam: ${input.exam}`,
    `Subject: ${input.subject || "mixed syllabus"}`,
    `Question count: ${input.questionCount}`,
    `Language: ${input.language || "bilingual Hindi-English"}`,
    `Difficulty: ${input.difficulty || "mixed"}`
  ].join("\n");
}

function parseQuestions(text: string, input: GeneratePaperInput): Question[] {
  let raw: unknown = [];
  try {
    raw = JSON.parse(text);
  } catch {
    raw = [];
  }
  const rows = Array.isArray(raw) ? raw : [];
  const questions = rows
    .map((item, index) => normalizeQuestion(item, index))
    .filter((item): item is Question => Boolean(item));

  return questions.length > 0 ? questions : createDemoQuestions(input);
}

function normalizeQuestion(item: unknown, index: number): Question | null {
  if (!item || typeof item !== "object") return null;
  const row = item as Record<string, unknown>;
  const text = String(row.text || "").trim();
  const options = Array.isArray(row.options) ? row.options : [];
  const normalizedOptions = options
    .map((option) => {
      const opt = option as Record<string, unknown>;
      const key = String(opt.key || "").toUpperCase();
      const optionText = String(opt.text || "").trim();
      if (!["A", "B", "C", "D", "E"].includes(key) || !optionText) return null;
      return { key: key as Question["correctOption"], text: optionText };
    })
    .filter((option): option is Question["options"][number] => Boolean(option));

  const correctOption = String(row.correctOption || "").toUpperCase() as Question["correctOption"];
  if (!text || normalizedOptions.length < 2 || !normalizedOptions.some((option) => option.key === correctOption)) {
    return null;
  }

  return {
    id: createId(`q${index + 1}`),
    text,
    options: normalizedOptions,
    correctOption,
    explanation: String(row.explanation || "").trim(),
    subject: String(row.subject || "").trim(),
    topic: String(row.topic || "").trim(),
    difficulty: normalizeDifficulty(row.difficulty)
  };
}

function normalizeDifficulty(value: unknown) {
  const item = String(value || "").toLowerCase();
  if (item === "easy" || item === "medium" || item === "hard") return item;
  return "medium";
}

function createDemoQuestions(input: GeneratePaperInput): Question[] {
  return Array.from({ length: Math.max(1, Math.min(input.questionCount, 10)) }, (_, index) => ({
    id: createId(`demo${index + 1}`),
    text: `${input.exam} ${input.subject || "Agriculture"} sample question ${index + 1}?`,
    options: [
      { key: "A", text: "Option A" },
      { key: "B", text: "Option B" },
      { key: "C", text: "Option C" },
      { key: "D", text: "Option D" }
    ],
    correctOption: "A",
    explanation: "AI provider env missing or unavailable, so this placeholder needs admin review.",
    subject: input.subject || "Agriculture",
    difficulty: "medium"
  }));
}

function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
