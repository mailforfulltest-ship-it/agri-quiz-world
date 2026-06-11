import { SiteHeader } from "@/components/SiteHeader";
import { products } from "@/lib/sample-data";

export default function AdminCoursesPage() {
  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="page-head">
          <h1>Course Management</h1>
          <p>Batch, test series, notes, free quiz aur pricing yahan manage honge.</p>
        </div>
        <div className="grid">
          {products.map((product) => (
            <article className="card card-pad" key={product.id}>
              <span className="tag">{product.type}</span>
              <h2>{product.title}</h2>
              <p className="muted">{product.exam}</p>
              <div className="price">{product.price === 0 ? "Free" : `Rs. ${product.price}`}</div>
              <button className="btn secondary">Edit</button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
