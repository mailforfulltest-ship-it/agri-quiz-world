import Link from "next/link";
import { BarChart3, FileSpreadsheet, LockKeyhole, PlayCircle, UploadCloud } from "lucide-react";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { exams, products } from "@/lib/sample-data";

export default function HomePage() {
  const features = [
    { title: "Razorpay Auto Access", body: "Verified payment ke baad course enrollment automatic.", Icon: LockKeyhole },
    { title: "Bilingual Test Player", body: "Default English, Hindi switch test ke beech mein available.", Icon: BarChart3 },
    { title: "YouTube Videos", body: "Unlisted video links ko course lessons mein embed karna.", Icon: PlayCircle },
    { title: "Google Sheets Import", body: "Sheet link se CSV export fetch karke question preview.", Icon: FileSpreadsheet },
    { title: "Bulk Upload", body: "CSV/Excel files se question bank fast manage karna.", Icon: UploadCloud }
  ];

  return (
    <main className="shell">
      <SiteHeader />
      <section className="hero">
        <div>
          <span className="tag green">All Agriculture Exams</span>
          <h1>Agri Learning Point</h1>
          <p>
            Bilingual mock tests, batches, notes, YouTube lessons and Razorpay auto-access in one free-first professional platform.
          </p>
          <div className="hero-actions">
            <Link href="/courses" className="btn">Explore Courses</Link>
            <Link href="/tests/demo" className="btn secondary">Try Mock Test</Link>
          </div>
        </div>
        <div className="hero-visual" aria-label="Platform highlights">
          <div className="stat-row">
            <div className="metric"><strong>300+</strong><span className="muted">Bilingual questions ready</span></div>
            <div className="metric"><strong>12</strong><span className="muted">Exam sections</span></div>
          </div>
          <div className="card card-pad">
            <div className="tag yellow">Question Upload Core</div>
            <h3>CSV, Excel, Google Sheet and manual imports</h3>
            <p className="muted">Admin can preview rows, catch errors, then import questions into the bank.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Exam Sections</h2>
            <p>Ek platform mein agriculture ke saare major exams ke liye separate preparation paths.</p>
          </div>
          <Link href="/exams" className="btn secondary">View All</Link>
        </div>
        <div className="grid">
          {exams.map((exam) => (
            <Link href={`/exams#${exam.id}`} className="card card-pad" key={exam.id}>
              <span className="tag green">{exam.courses} Courses</span>
              <h3>{exam.name}</h3>
              <p className="muted">{exam.tests} mock tests and topic practice sets.</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>Course Types</h2>
            <p>Batch, test series, notes, individual tests and free quiz sab ek catalog mein.</p>
          </div>
        </div>
        <div className="grid">
          {products.map((product) => (
            <div className="card card-pad" key={product.id}>
              <span className="tag">{product.type}</span>
              <h3>{product.title}</h3>
              <p className="muted">{product.exam}</p>
              <div className="price">{product.price === 0 ? "Free" : `Rs. ${product.price}`}</div>
              <p className="muted">{product.lessons} lessons • {product.tests} tests • {product.notes} notes</p>
              <Link href={`/courses/${product.id}`} className="btn secondary">Open</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="grid">
          {features.map(({ title, body, Icon }) => (
            <div className="card card-pad" key={title}>
              <Icon size={28} color="#217a45" />
              <h3>{title}</h3>
              <p className="muted">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
