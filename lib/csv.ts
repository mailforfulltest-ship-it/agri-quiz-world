export type QuestionRow = Record<string, string>;

type Mapping = Record<string, number>;

const aliases: Record<string, string[]> = {
  question_en: ["question_en", "question english", "english question", "question", "ques", "q", "प्रश्न", "question text"],
  question_hi: ["question_hi", "question hindi", "hindi question", "hindi", "हिंदी प्रश्न", "प्रश्न हिंदी"],
  option_a_en: ["option_a_en", "option a english", "a_en", "a", "option a", "opt a", "option1", "option 1"],
  option_a_hi: ["option_a_hi", "option a hindi", "a_hi", "a hindi", "विकल्प अ", "विकल्प a"],
  option_b_en: ["option_b_en", "option b english", "b_en", "b", "option b", "opt b", "option2", "option 2"],
  option_b_hi: ["option_b_hi", "option b hindi", "b_hi", "b hindi", "विकल्प ब", "विकल्प b"],
  option_c_en: ["option_c_en", "option c english", "c_en", "c", "option c", "opt c", "option3", "option 3"],
  option_c_hi: ["option_c_hi", "option c hindi", "c_hi", "c hindi", "विकल्प स", "विकल्प c"],
  option_d_en: ["option_d_en", "option d english", "d_en", "d", "option d", "opt d", "option4", "option 4"],
  option_d_hi: ["option_d_hi", "option d hindi", "d_hi", "d hindi", "विकल्प द", "विकल्प d"],
  option_e_en: ["option_e_en", "option e english", "e_en", "e", "option e", "opt e", "option5", "option 5"],
  option_e_hi: ["option_e_hi", "option e hindi", "e_hi", "e hindi", "विकल्प e"],
  correct_option: ["correct_option", "correct", "answer", "ans", "right answer", "correct answer", "उत्तर", "सही उत्तर"],
  explanation_en: ["explanation_en", "explanation english", "solution_en", "solution english", "explanation", "solution"],
  explanation_hi: ["explanation_hi", "explanation hindi", "solution_hi", "solution hindi", "व्याख्या", "समाधान"],
  subject: ["subject", "विषय"],
  chapter: ["chapter", "unit", "topic", "अध्याय", "टॉपिक"],
  difficulty: ["difficulty", "level", "कठिनाई"]
};

export const baseQuestionColumns = [
  "question_en",
  "question_hi",
  "option_a_en",
  "option_a_hi",
  "option_b_en",
  "option_b_hi",
  "option_c_en",
  "option_c_hi",
  "option_d_en",
  "option_d_hi",
  "option_e_en",
  "option_e_hi",
  "correct_option",
  "explanation_en",
  "explanation_hi"
];

export function parseCsv(text: string): QuestionRow[] {
  const rows = parseCsvTable(text);
  if (rows.length < 2) return [];

  const headers = rows[0].map((header) => normalizeHeader(header));
  return rows.slice(1).map((cells) => rowFromCells(headers, cells));
}

export function parseCsvTable(text: string): string[][] {
  const rows: string[][] = [];
  let value = "";
  let row: string[] = [];
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function rowFromCells(headers: string[], cells: string[]) {
  const item: QuestionRow = {};
  headers.forEach((header, index) => {
    item[header] = cells[index] ?? "";
  });
  return item;
}

export function normalizeHeader(header: string) {
  return header.trim().toLowerCase().replace(/[.:]/g, "").replace(/\s+/g, "_");
}

export function validateQuestionRows(rows: QuestionRow[]) {
  return rows.map((row, index) => {
    const missing: string[] = [];
    const optionCount = Number(row.options_count || (row.option_e_en || row.option_e_hi ? 5 : 4));
    if (!row.question_en && !row.question_hi) missing.push("question");
    for (const option of ["a", "b", "c", "d"]) {
      if (!row[`option_${option}_en`] && !row[`option_${option}_hi`]) missing.push(`option_${option}`);
    }
    if (optionCount === 5 && !row.option_e_en && !row.option_e_hi) missing.push("option_e");
    const correct = (row.correct_option || "").toUpperCase();
    const validAnswers = optionCount === 5 ? ["A", "B", "C", "D", "E", "1", "2", "3", "4", "5"] : ["A", "B", "C", "D", "1", "2", "3", "4"];
    if (!validAnswers.includes(correct)) {
      missing.push("valid_correct_option");
    }
    return { index: index + 1, row, missing, valid: missing.length === 0 };
  });
}

export function googleSheetToCsvUrl(url: string) {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) return url;
  const gid = url.match(/[?&]gid=(\d+)/)?.[1] ?? "0";
  return `https://docs.google.com/spreadsheets/d/${match[1]}/export?format=csv&gid=${gid}`;
}

export function smartNormalizeQuestions(text: string, options?: { setSize?: number; testPrefix?: string }) {
  const table = parseCsvTable(text);
  const headerRowIndex = detectHeaderRow(table);
  const headers = (table[headerRowIndex] ?? []).map((header) => normalizeHeader(header));
  const mapping = buildMapping(headers);
  const dataRows = table.slice(headerRowIndex + 1);
  const setSize = Math.max(1, options?.setSize || 100);
  const testPrefix = options?.testPrefix?.trim() || "Test No";

  const rows: QuestionRow[] = dataRows
    .map((cells, index) => normalizeMappedRow(cells, mapping, index + headerRowIndex + 2))
    .filter((row) => row.question_en || row.question_hi || row.option_a_en || row.option_a_hi)
    .map((row, index) => ({
      ...row,
      set_number: String(Math.floor(index / setSize) + 1),
      test_title: `${testPrefix} ${Math.floor(index / setSize) + 1}`
    }));

  return {
    rows,
    analysis: {
      headerRow: headerRowIndex + 1,
      totalRows: rows.length,
      optionCount: rows.some((row) => row.option_e_en || row.option_e_hi) ? 5 : 4,
      setSize,
      setCount: Math.ceil(rows.length / setSize),
      detectedFields: Object.keys(mapping),
      mapping: Object.fromEntries(Object.entries(mapping).map(([field, index]) => [field, headers[index] ?? `Column ${index + 1}`]))
    }
  };
}

function detectHeaderRow(table: string[][]) {
  let bestIndex = 0;
  let bestScore = -1;
  table.slice(0, 30).forEach((row, index) => {
    const headers = row.map((cell) => normalizeHeader(cell));
    const mapping = buildMapping(headers);
    const score = Object.keys(mapping).length;
    if (score > bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return bestIndex;
}

function buildMapping(headers: string[]): Mapping {
  const mapping: Mapping = {};
  Object.entries(aliases).forEach(([field, names]) => {
    const index = headers.findIndex((header) => names.map(normalizeHeader).includes(header));
    if (index >= 0) mapping[field] = index;
  });
  return mapping;
}

function value(cells: string[], mapping: Mapping, field: string) {
  const index = mapping[field];
  return index === undefined ? "" : (cells[index] ?? "").trim();
}

function normalizeMappedRow(cells: string[], mapping: Mapping, sourceRow: number): QuestionRow {
  const questionEn = value(cells, mapping, "question_en");
  const questionHi = value(cells, mapping, "question_hi");
  const row: QuestionRow = {
    question_en: questionEn || questionHi,
    question_hi: questionHi || questionEn,
    option_a_en: value(cells, mapping, "option_a_en") || value(cells, mapping, "option_a_hi"),
    option_a_hi: value(cells, mapping, "option_a_hi") || value(cells, mapping, "option_a_en"),
    option_b_en: value(cells, mapping, "option_b_en") || value(cells, mapping, "option_b_hi"),
    option_b_hi: value(cells, mapping, "option_b_hi") || value(cells, mapping, "option_b_en"),
    option_c_en: value(cells, mapping, "option_c_en") || value(cells, mapping, "option_c_hi"),
    option_c_hi: value(cells, mapping, "option_c_hi") || value(cells, mapping, "option_c_en"),
    option_d_en: value(cells, mapping, "option_d_en") || value(cells, mapping, "option_d_hi"),
    option_d_hi: value(cells, mapping, "option_d_hi") || value(cells, mapping, "option_d_en"),
    option_e_en: value(cells, mapping, "option_e_en") || value(cells, mapping, "option_e_hi"),
    option_e_hi: value(cells, mapping, "option_e_hi") || value(cells, mapping, "option_e_en"),
    correct_option: normalizeAnswer(value(cells, mapping, "correct_option")),
    explanation_en: value(cells, mapping, "explanation_en") || value(cells, mapping, "explanation_hi"),
    explanation_hi: value(cells, mapping, "explanation_hi") || value(cells, mapping, "explanation_en"),
    subject: value(cells, mapping, "subject"),
    chapter: value(cells, mapping, "chapter"),
    difficulty: value(cells, mapping, "difficulty"),
    source_row: String(sourceRow)
  };
  row.options_count = row.option_e_en || row.option_e_hi ? "5" : "4";
  return row;
}

function normalizeAnswer(answer: string) {
  const clean = answer.trim().toUpperCase();
  const optionMatch = clean.match(/[A-E]/);
  if (optionMatch) return optionMatch[0];
  return clean;
}
