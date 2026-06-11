import { SiteHeader } from "@/components/SiteHeader";

export default function AdminTelegramPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="grid two">
          <div className="page-head">
            <h1>Telegram Notices</h1>
            <p>Bot token aur chat id env mein set hone ke baad admin notices Telegram par jayenge.</p>
          </div>
          <form className="card card-pad form">
            <div className="field">
              <label>Notice Title</label>
              <input placeholder="New mock test live" />
            </div>
            <div className="field">
              <label>Message</label>
              <textarea rows={6} placeholder="Message for students..." />
            </div>
            <button className="btn" type="button">Send Telegram Notice</button>
          </form>
        </div>
      </section>
    </main>
  );
}
