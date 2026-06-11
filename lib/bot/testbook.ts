import type { Question, Quiz } from "./types";

type TestbookImportInput = {
  ownerTelegramId: number;
  exam: string;
  testName: string;
};

export async function importTestbookQuiz(input: TestbookImportInput): Promise<Quiz> {
  const now = new Date().toISOString();
  const questions = await loadAccessibleTestbookQuestions(input);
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
      importMode: "pluggable",
      note: "Connect an official/export/session-backed importer before using paid platform content in production."
    }
  };
}

async function loadAccessibleTestbookQuestions(input: TestbookImportInput): Promise<Question[]> {
  return [
    {
      id: createId("tbq1"),
      text: `${input.testName}: imported question preview 1`,
      options: [
        { key: "A", text: "Option A" },
        { key: "B", text: "Option B" },
        { key: "C", text: "Option C" },
        { key: "D", text: "Option D" }
      ],
      correctOption: "A",
      explanation:
        "Testbook importer adapter is ready. Add official export/API/session extraction before production import.",
      subject: input.exam,
      difficulty: "medium"
    }
  ];
}

function createId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
