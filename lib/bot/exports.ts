import type { LiveSession, Quiz } from "./types";

export function buildQuizHtml(quiz: Quiz, session?: LiveSession) {
  const questionButtons = quiz.questions
    .map((_, index) => `<button class="palette-button" data-index="${index}">${index + 1}</button>`)
    .join("");
  const questions = quiz.questions
    .map((question, index) => {
      const options = question.options
        .map(
          (option) => `
            <label class="option">
              <input type="radio" name="q${index}" value="${escapeHtml(option.key)}" />
              <span>${escapeHtml(option.key)}. ${escapeHtml(option.text)}</span>
            </label>`
        )
        .join("");
      return `
        <section class="question-card" data-question="${index}">
          <div class="question-meta">
            <span>Question ${index + 1} of ${quiz.questions.length}</span>
            <span>${escapeHtml(question.subject || quiz.exam || "General")}</span>
          </div>
          <h2>${escapeHtml(question.text)}</h2>
          <div class="options">${options}</div>
          <div class="actions">
            <button type="button" class="secondary">Mark for review</button>
            <button type="button">Save answer</button>
          </div>
        </section>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(quiz.title)}</title>
  <style>
    :root { color-scheme: light; font-family: Arial, sans-serif; }
    body { margin: 0; background: #f4f7f2; color: #172018; }
    header { background: #174b2b; color: #fff; padding: 18px 24px; display: flex; justify-content: space-between; gap: 16px; }
    main { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 18px; padding: 18px; max-width: 1200px; margin: 0 auto; }
    h1, h2, p { margin-top: 0; }
    .paper-meta { display: flex; flex-wrap: wrap; gap: 10px; font-size: 14px; }
    .chip { background: rgba(255,255,255,.16); padding: 6px 10px; border-radius: 4px; }
    .question-card, aside, .result { background: #fff; border: 1px solid #d8e1d4; border-radius: 8px; padding: 18px; margin-bottom: 14px; }
    .question-meta { display: flex; justify-content: space-between; color: #57705f; font-size: 13px; margin-bottom: 10px; }
    .options { display: grid; gap: 10px; }
    .option { display: flex; gap: 10px; border: 1px solid #d8e1d4; border-radius: 6px; padding: 12px; }
    .actions { display: flex; gap: 10px; margin-top: 16px; }
    button { border: 0; background: #1f7a3f; color: #fff; border-radius: 6px; padding: 10px 14px; font-weight: 700; cursor: pointer; }
    button.secondary { background: #e8efe6; color: #174b2b; }
    .palette { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
    .palette-button { background: #e8efe6; color: #174b2b; padding: 9px 0; }
    @media (max-width: 820px) { main { grid-template-columns: 1fr; } header { display: block; } }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>${escapeHtml(quiz.title)}</h1>
      <div class="paper-meta">
        <span class="chip">${escapeHtml(quiz.exam || "Exam")}</span>
        <span class="chip">${quiz.questions.length} Questions</span>
        <span class="chip">${session ? `${session.timerSeconds}s per question` : "Practice mode"}</span>
      </div>
    </div>
    <strong>Agri Learning Point</strong>
  </header>
  <main>
    <div>
      ${questions}
      <section class="result">
        <h2>Answer Key</h2>
        ${quiz.questions
          .map(
            (question, index) =>
              `<p><strong>${index + 1}. ${escapeHtml(question.correctOption)}</strong> ${escapeHtml(
                question.explanation || ""
              )}</p>`
          )
          .join("")}
      </section>
    </div>
    <aside>
      <h2>Question Palette</h2>
      <div class="palette">${questionButtons}</div>
      <hr />
      <button type="button">Submit Test</button>
    </aside>
  </main>
</body>
</html>`;
}

export function buildSimplePdf(quiz: Quiz) {
  const lines = [
    "Agri Learning Point",
    quiz.title,
    `Exam: ${quiz.exam || "General"}`,
    `Questions: ${quiz.questions.length}`,
    "",
    ...quiz.questions.flatMap((question, index) => [
      `${index + 1}. ${question.text}`,
      ...question.options.map((option) => `   ${option.key}. ${option.text}`),
      `Answer: ${question.correctOption}`,
      question.explanation ? `Explanation: ${question.explanation}` : "",
      ""
    ])
  ];
  return Buffer.from(buildPdfDocument(lines), "binary");
}

function buildPdfDocument(lines: string[]) {
  const sanitized = lines.map((line) => line.replace(/[^\x20-\x7E]/g, " ")).join("\\n");
  const stream = `BT /F1 10 Tf 50 790 Td ${sanitized
    .split("\\n")
    .map((line, index) => `${index === 0 ? "" : "0 -14 Td"}(${escapePdf(line.slice(0, 95))}) Tj`)
    .join(" ")} ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  ];
  let body = "%PDF-1.4\n";
  const offsets: number[] = [0];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    body += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  body += `trailer << /Root 1 0 R /Size ${objects.length + 1} >>\nstartxref\n${xref}\n%%EOF`;
  return body;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapePdf(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
