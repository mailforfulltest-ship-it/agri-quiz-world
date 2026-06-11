import { SiteHeader } from "@/components/SiteHeader";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="grid two">
          <div className="page-head">
            <h1>Login</h1>
            <p>Supabase Auth connect hone ke baad email/password aur Google login yahan se chalega.</p>
          </div>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
