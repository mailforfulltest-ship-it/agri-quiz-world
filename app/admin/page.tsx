import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function AdminPage() {
  const modules = [
    ["Question Imports", "CSV, Excel, Google Sheet, manual aur AI-ready upload manager.", "/admin/questions"],
    ["Courses", "Batch, test series, notes, free quiz and pricing setup.", "/admin/courses"],
    ["Payments", "Razorpay orders, successful payments and enrollments.", "/admin/payments"],
    ["Telegram", "Notices and admin alerts through Telegram bot.", "/admin/telegram"]
  ];

  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Admin Panel</h1>
          <p>Single-owner admin setup. Supabase role protection production mein enable rahega.</p>
        </div>
        <div className="grid">
          {modules.map(([title, body, href]) => (
            <Link href={href} className="card card-pad" key={href}>
              <span className="tag green">Admin</span>
              <h2>{title}</h2>
              <p className="muted">{body}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
