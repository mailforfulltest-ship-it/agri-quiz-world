import type { Question, Quiz } from "./types";

type TestbookImportInput = {
  ownerTelegramId: number;
  exam: string;
  testName: string;
};

export async function importTestbookQuiz(input: TestbookImportInput): Promise<Quiz> {
  const now = new Date().toISOString();
  const questions = createDraftQuestions(input);
  return {
    id: createId("tb"),
    ownerTelegramId: input.ownerTelegramId,
    title: input.testName,
    exam: input.exam,
    source: "testbook",
    status: "draft",
    questions,
    createdAt: now,
    updatedAt: now,
    metadata: {
      importMode: "draft",
      note: "Draft created from exam/test name. Use paste-content mode for exact authorized Testbook content."
    }
  };
}

export function createTestbookQuizFromText(input: TestbookImportInput & { content: string }): Quiz {
  const now = new Date().toISOString();
  const parsed = parseQuestionText(input.content, input.exam);
  return {
    id: createId("tb"),
    ownerTelegramId: input.ownerTelegramId,
    title: input.testName,
    exam: input.exam,
    source: "testbook",
    status: "draft",
    questions: parsed.length > 0 ? parsed : createDraftQuestions(input),
    createdAt: now,
    updatedAt: now,
    metadata: {
      importMode: parsed.length > 0 ? "pasted_authorized_content" : "draft_fallback",
      parsedQuestions: parsed.length
    }
  };
}

function parseQuestionText(content: string, exam: string): Question[] {
  const blocks = content
    .replace(/\r/g, "")
    .split(/\n\s*\n|(?=\n?\s*(?:Q\.?|Question)\s*\d+)/i)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block, index) => parseQuestionBlock(block, index, exam))
    .filter((question): question is Question => Boolean(question));
}

function parseQuestionBlock(block: string, index: number, exam: string): Question | null {
  const lines = block
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 5) return null;

  const optionLines = lines.filter((line) => /^[A-E][).:\-\s]/i.test(line));
  if (optionLines.length < 2) return null;

  const firstOptionIndex = lines.findIndex((line) => /^[A-E][).:\-\s]/i.test(line));
  const questionText = lines
    .slice(0, firstOptionIndex)
    .join(" ")
    .replace(/^(Q\.?|Question)\s*\d+[\).:\-\s]*/i, "")
    .trim();

  const options = optionLines.map((line) => ({
    key: line[0].toUpperCase() as Question["correctOption"],
    text: line.replace(/^[A-E][).:\-\s]+/i, "").trim()
  }));

  const answerLine = lines.find((line) => /^(answer|ans|correct)/i.test(line));
  const answerMatch = answerLine?.match(/[A-E]/i);
  const explanationLineIndex = lines.findIndex((line) => /^(explanation|solution)/i.test(line));
  const explanation =
    explanationLineIndex >= 0
      ? lines
          .slice(explanationLineIndex)
          .join(" ")
          .replace(/^(explanation|solution)[\s:.-]*/i, "")
          .trim()
      : "";

  if (!questionText || !answerMatch) return null;
  return {
    id: createId(`tbq${index + 1}`),
    text: questionText,
    options,
    correctOption: answerMatch[0].toUpperCase() as Question["correctOption"],
    explanation,
    subject: exam,
    difficulty: "medium"
  };
}

function createDraftQuestions(input: TestbookImportInput): Question[] {
  return Array.from({ length: 10 }, (_, index) => ({
    id: createId(`tbq${index + 1}`),
    text: `${input.testName}: draft question ${index + 1}`,
    options: [
      { key: "A", text: "Option A" },
      { key: "B", text: "Option B" },
      { key: "C", text: "Option C" },
      { key: "D", text: "Option D" }
    ],
    correctOption: "A",
    explanation: "Draft placeholder. Paste authorized test content to create exact questions.",
    subject: input.exam,
    difficulty: "medium"
  }));
}

function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
