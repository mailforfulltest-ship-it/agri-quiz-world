import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function DashboardPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Student Dashboard</h1>
          <p>Enrollment, progress, recent tests aur notes ka student view.</p>
        </div>
        <div className="grid">
          <div className="card card-pad">
            <span className="tag green">Active</span>
            <h2>Agriculture Foundation Batch</h2>
            <p className="muted">23% complete</p>
            <Link href="/courses/foundation-batch" className="btn secondary">Continue</Link>
          </div>
          <div className="card card-pad">
            <span className="tag">Recent Test</span>
            <h2>Soil Science Practice</h2>
            <p className="muted">Score and solution review will appear here.</p>
            <Link href="/tests/demo" className="btn secondary">Practice</Link>
          </div>
          <div className="card card-pad">
            <span className="tag yellow">Notice</span>
            <h2>Telegram alerts enabled</h2>
            <p className="muted">Admin notices can be sent to Telegram channel/group.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
