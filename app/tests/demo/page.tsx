"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { demoQuestions } from "@/lib/sample-data";

type Lang = "en" | "hi";

export default function DemoTestPage() {
  const [lang, setLang] = useState<Lang>("en");
  const [active, setActive] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    return demoQuestions.reduce((total, question) => total + (answers[question.id] === question.correct ? 1 : 0), 0);
  }, [answers]);

  const question = demoQuestions[active];
  const options = lang === "en" ? question.options_en : question.options_hi;

  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="section-head">
          <div>
            <h1>Bilingual Mock Test</h1>
            <p>Default English hai. Test ke beech mein Hindi/English switch kar sakte hain.</p>
          </div>
          <div className="tabs">
            <button className={`tab ${lang === "en" ? "active" : ""}`} onClick={() => setLang("en")}>English</button>
            <button className={`tab ${lang === "hi" ? "active" : ""}`} onClick={() => setLang("hi")}>Hindi</button>
          </div>
        </div>

        {submitted ? (
          <div className="card card-pad">
            <span className="tag green">Result</span>
            <h2>Your Score: {score}/{demoQuestions.length}</h2>
            <p className="muted">Final system mein section analysis, rank, percentile aur bilingual solutions aayenge.</p>
            <Link href="/dashboard" className="btn">Go to Dashboard</Link>
          </div>
        ) : (
          <div className="test-layout">
            <article className="card card-pad question-box">
              <span className="tag">Question {active + 1}</span>
              <h2>{lang === "en" ? question.question_en : question.question_hi}</h2>
              {options.map((option, index) => (
                <button
                  className={`option ${answers[question.id] === index ? "active" : ""}`}
                  key={option}
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: index }))}
                >
                  <strong>{String.fromCharCode(65 + index)}.</strong>
                  <span>{option}</span>
                </button>
              ))}
              <div className="hero-actions" style={{ marginTop: 18 }}>
                <button className="btn secondary" disabled={active === 0} onClick={() => setActive((item) => item - 1)}>Previous</button>
                <button className="btn secondary" disabled={active === demoQuestions.length - 1} onClick={() => setActive((item) => item + 1)}>Next</button>
                <button className="btn" onClick={() => setSubmitted(true)}>Submit</button>
              </div>
            </article>
            <aside className="card card-pad">
              <h3>Question Palette</h3>
              <div className="palette">
                {demoQuestions.map((item, index) => (
                  <button
                    className={answers[item.id] !== undefined ? "done" : ""}
                    key={item.id}
                    onClick={() => setActive(index)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <p className="muted">{Object.keys(answers).length} answered out of {demoQuestions.length}.</p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
