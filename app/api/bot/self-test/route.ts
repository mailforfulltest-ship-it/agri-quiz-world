import { NextResponse } from "next/server";
import { buildQuizHtml, buildSimplePdf } from "@/lib/bot/exports";
import { getBotStore } from "@/lib/bot/store";
import { createTestbookQuizFromText } from "@/lib/bot/testbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const sample = [
    "Q1. Which crop is known as king of cereals?",
    "A. Wheat",
    "B. Rice",
    "C. Maize",
    "D. Barley",
    "Answer: C",
    "Explanation: Maize is commonly called the king of cereals.",
    "",
    "Q2. Which nutrient is most associated with chlorophyll?",
    "A. Nitrogen",
    "B. Potassium",
    "C. Sulphur",
    "D. Zinc",
    "Answer: A"
  ].join("\n");

  const quiz = createTestbookQuizFromText({
    ownerTelegramId: 0,
    exam: "SELF TEST",
    testName: "Parser Self Test",
    content: sample
  });
  const store = await getBotStore();
  await store.saveQuiz(quiz);
  const found = await store.getQuiz(quiz.id);
  const html = buildQuizHtml(quiz);
  const pdf = buildSimplePdf(quiz);

  return NextResponse.json({
    ok: true,
    checks: {
      pastedQuestionParser: quiz.questions.length === 2,
      storeSaveAndRead: Boolean(found),
      htmlExport: html.includes("Parser Self Test"),
      pdfExportBytes: pdf.byteLength > 100
    },
    sampleQuizId: quiz.id
  });
}
