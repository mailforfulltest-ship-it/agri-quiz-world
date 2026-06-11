import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { exams } from "@/lib/sample-data";

export default function ExamsPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Exam Sections</h1>
          <p>Har exam ke liye batches, test series, free quiz aur notes attach kiye ja sakte hain.</p>
        </div>
        <div className="grid">
          {exams.map((exam) => (
            <article className="card card-pad" id={exam.id} key={exam.id}>
              <span className="tag green">{exam.tests} Tests</span>
              <h2>{exam.name}</h2>
              <p className="muted">{exam.courses} active course groups with bilingual practice support.</p>
              <button className="btn secondary">Manage Path</button>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
