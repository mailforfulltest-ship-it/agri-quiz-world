import Link from "next/link";
import { BookOpen, ShieldCheck } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <span className="brand-mark"><BookOpen size={20} /></span>
        <span>Agri Learning Point</span>
      </Link>
      <nav className="nav" aria-label="Primary navigation">
        <Link href="/exams">Exams</Link>
        <Link href="/courses">Courses</Link>
        <Link href="/tests/demo">Mock Test</Link>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/admin">Admin</Link>
      </nav>
      <div className="actions">
        <Link className="btn secondary" href="/login">Login</Link>
        <Link className="btn" href="/courses"><ShieldCheck size={17} /> Start</Link>
      </div>
    </header>
  );
}
