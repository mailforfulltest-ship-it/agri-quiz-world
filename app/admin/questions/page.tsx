"use client";

import { ChangeEvent, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { SiteHeader } from "@/components/SiteHeader";
import { googleSheetToCsvUrl, QuestionRow, smartNormalizeQuestions, validateQuestionRows } from "@/lib/csv";

type UploadMode = "manual" | "csv" | "excel" | "google" | "ai";

const emptyManualRow: QuestionRow = {
  question_en: "",
  question_hi: "",
  option_a_en: "",
  option_a_hi: "",
  option_b_en: "",
  option_b_hi: "",
  option_c_en: "",
  option_c_hi: "",
  option_d_en: "",
  option_d_hi: "",
  option_e_en: "",
  option_e_hi: "",
  correct_option: "A",
  explanation_en: "",
  explanation_hi: ""
};

type ImportAnalysis = {
  headerRow: number;
  totalRows: number;
  optionCount: number;
  setSize: number;
  setCount: number;
  detectedFields: string[];
  mapping: Record<string, string>;
};

export default function AdminQuestionsPage() {
  const [mode, setMode] = useState<UploadMode>("google");
  const [rows, setRows] = useState<QuestionRow[]>([]);
  const [manual, setManual] = useState<QuestionRow>(emptyManualRow);
  const [sheetUrl, setSheetUrl] = useState("");
  const [setSize, setSetSize] = useState(100);
  const [testPrefix, setTestPrefix] = useState("Test No");
  const [analysis, setAnalysis] = useState<ImportAnalysis | null>(null);
  const [status, setStatus] = useState("Ready");

  const validation = useMemo(() => validateQuestionRows(rows), [rows]);
  const validRows = validation.filter((item) => item.valid).length;

  function applySmartImport(text: string) {
    const result = smartNormalizeQuestions(text, { setSize, testPrefix });
    setRows(result.rows);
    setAnalysis(result.analysis);
  }

  async function handleCsvFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setStatus(`Reading ${file.name}`);
    const text = await file.text();
    applySmartImport(text);
    setStatus("CSV analyzed. Mapping aur test sets preview me check karein.");
  }

  async function handleExcelFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setStatus(`Reading ${file.name}`);
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    applySmartImport(csv);
    setStatus("Excel analyzed. Mapping aur test sets preview me check karein.");
  }

  async function importGoogleSheet() {
    setStatus("Fetching Google Sheet CSV export");
    const csvUrl = googleSheetToCsvUrl(sheetUrl);
    const response = await fetch(csvUrl);
    const text = await response.text();
    applySmartImport(text);
    setStatus("Google Sheet analyzed. Mapping aur test sets preview me check karein.");
  }

  function addManualRow() {
    setRows((current) => [
      {
        ...manual,
        options_count: manual.option_e_en || manual.option_e_hi ? "5" : "4",
        set_number: "1",
        test_title: `${testPrefix} 1`
      },
      ...current
    ]);
    setManual(emptyManualRow);
    setStatus("Manual question added to preview.");
  }

  async function savePreview() {
    const cleanRows = validation.filter((item) => item.valid).map((item) => item.row);
    const response = await fetch("/api/admin/questions/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: cleanRows, source: mode, setSize, testPrefix })
    });
    const result = await response.json();
    setStatus(result.message ?? "Import request completed.");
  }

  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="section-head">
          <div>
            <h1>Question Upload Manager</h1>
            <p>Smart import: Google Sheet, CSV, Excel, manual aur AI-ready formatting workflow.</p>
          </div>
          <div className="tag green">{validRows}/{rows.length} valid</div>
        </div>

        <div className="tabs" style={{ marginBottom: 16 }}>
          {(["google", "csv", "excel", "manual", "ai"] as UploadMode[]).map((item) => (
            <button className={`tab ${mode === item ? "active" : ""}`} key={item} onClick={() => setMode(item)}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="grid two">
          <section className="card card-pad">
            {mode === "google" && (
              <div className="form">
                <div className="field">
                  <label>Google Sheet Link</label>
                  <input value={sheetUrl} onChange={(event) => setSheetUrl(event.target.value)} placeholder="https://docs.google.com/spreadsheets/d/..." />
                </div>
                <ImportSettings setSize={setSize} setSetSize={setSetSize} testPrefix={testPrefix} setTestPrefix={setTestPrefix} />
                <button className="btn" type="button" onClick={importGoogleSheet}>Fetch and Analyze Sheet</button>
                <p className="muted">Sheet ko Anyone with link can view rakhna hoga. System pehle columns detect karega, phir questions ko test sets me divide karega.</p>
              </div>
            )}

            {mode === "csv" && (
              <div className="form">
                <div className="field">
                  <label>CSV File</label>
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvFile} />
                </div>
                <ImportSettings setSize={setSize} setSetSize={setSetSize} testPrefix={testPrefix} setTestPrefix={setTestPrefix} />
              </div>
            )}

            {mode === "excel" && (
              <div className="form">
                <div className="field">
                  <label>Excel File</label>
                  <input type="file" accept=".xlsx,.xls" onChange={handleExcelFile} />
                </div>
                <ImportSettings setSize={setSize} setSetSize={setSetSize} testPrefix={testPrefix} setTestPrefix={setTestPrefix} />
              </div>
            )}

            {mode === "manual" && (
              <div className="form">
                {Object.keys(emptyManualRow).map((key) => (
                  <div className="field" key={key}>
                    <label>{key}</label>
                    <input value={manual[key] ?? ""} onChange={(event) => setManual((current) => ({ ...current, [key]: event.target.value }))} />
                  </div>
                ))}
                <button className="btn" type="button" onClick={addManualRow}>Add to Preview</button>
              </div>
            )}

            {mode === "ai" && (
              <div className="form">
                <div className="field">
                  <label>AI Formatting Instruction</label>
                  <textarea rows={5} placeholder="Example: Is sheet me question column C me hai, answer H me hai, 100-100 question ke tests banao..." />
                </div>
                <button className="btn secondary" type="button">AI mapping assistant next phase me enable hoga</button>
                <p className="muted">Zero-cost setup me AI optional rahega. Abhi smart detector common formats ko automatically handle karega.</p>
              </div>
            )}
          </section>

          <aside className="card card-pad">
            <h2>Smart Sheet Reader</h2>
            <p className="muted">Fixed required format compulsory nahi hai. System question, options, answer, explanation, subject aur chapter columns ko common names se detect karega.</p>
            <p className="muted">4 ya 5 options dono valid hain. Explanation optional hai. Hindi/English me se ek missing ho to same text fallback ke roop me save hoga.</p>
            {analysis && (
              <div className="card card-pad" style={{ boxShadow: "none", marginTop: 12 }}>
                <strong>Detected</strong>
                <p className="muted">
                  Header row: {analysis.headerRow} | Rows: {analysis.totalRows} | Options: {analysis.optionCount} | Tests: {analysis.setCount}
                </p>
                <p className="muted">Fields: {analysis.detectedFields.join(", ")}</p>
              </div>
            )}
            <p className="muted">{status}</p>
            <button className="btn" type="button" disabled={validRows === 0} onClick={savePreview}>Import Valid Rows</button>
          </aside>
        </div>

        <section className="section" style={{ paddingLeft: 0, paddingRight: 0 }}>
          <div className="section-head">
            <h2>Preview</h2>
            <button className="btn secondary" type="button" onClick={() => setRows([])}>Clear</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Row</th>
                  <th>Question EN</th>
                  <th>Question HI</th>
                  <th>Correct</th>
                  <th>Options</th>
                  <th>Test Set</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {validation.map((item) => (
                  <tr key={item.index}>
                    <td>{item.index}</td>
                    <td>{item.row.question_en}</td>
                    <td>{item.row.question_hi}</td>
                    <td>{item.row.correct_option}</td>
                    <td>{item.row.options_count ?? "4"}</td>
                    <td>{item.row.test_title ?? "-"}</td>
                    <td>{item.valid ? "Ready" : `Missing: ${item.missing.join(", ")}`}</td>
                  </tr>
                ))}
                {validation.length === 0 && (
                  <tr><td colSpan={7}>No rows loaded.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

function ImportSettings({
  setSize,
  setSetSize,
  testPrefix,
  setTestPrefix
}: {
  setSize: number;
  setSetSize: (value: number) => void;
  testPrefix: string;
  setTestPrefix: (value: string) => void;
}) {
  return (
    <div className="grid two">
      <div className="field">
        <label>Questions per Test</label>
        <select value={setSize} onChange={(event) => setSetSize(Number(event.target.value))}>
          <option value={50}>50</option>
          <option value={100}>100</option>
          <option value={200}>200</option>
        </select>
      </div>
      <div className="field">
        <label>Test Name Prefix</label>
        <input value={testPrefix} onChange={(event) => setTestPrefix(event.target.value)} placeholder="Test No" />
      </div>
    </div>
  );
}
