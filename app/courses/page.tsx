import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { products } from "@/lib/sample-data";

export default function CoursesPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Courses and Test Series</h1>
          <p>Free aur paid dono content yahan se discover hoga. Paid item Razorpay se unlock hoga.</p>
        </div>
        <div className="filter-row" style={{ marginBottom: 18 }}>
          <button className="btn secondary">All</button>
          <button className="btn secondary">Batch</button>
          <button className="btn secondary">Test Series</button>
          <button className="btn secondary">Notes</button>
          <button className="btn secondary">Free Quiz</button>
        </div>
        <div className="grid">
          {products.map((product) => (
            <article className="card card-pad" key={product.id}>
              <span className="tag">{product.type}</span>
              <h2>{product.title}</h2>
              <p className="muted">{product.exam}</p>
              <div className="price">{product.price === 0 ? "Free" : `Rs. ${product.price}`}</div>
              <p className="muted">{product.access === "paid" ? "Razorpay unlock" : "Open access"}</p>
              <Link className="btn" href={`/courses/${product.id}`}>View Details</Link>
            </article>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
