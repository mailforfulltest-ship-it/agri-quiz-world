import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { products } from "@/lib/sample-data";

export default async function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = products.find((item) => item.id === id);
  if (!product) notFound();

  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="grid two">
          <div>
            <span className="tag">{product.type}</span>
            <h1>{product.title}</h1>
            <p className="muted">{product.exam}</p>
            <p>
              Is item mein bilingual tests, video lessons, downloadable notes aur student dashboard progress tracking rahega.
            </p>
            <div className="hero-actions">
              {product.price === 0 ? (
                <Link href="/tests/demo" className="btn">Start Free</Link>
              ) : (
                <Link href={`/checkout?product=${product.id}`} className="btn">Buy with Razorpay</Link>
              )}
              <Link href="/dashboard" className="btn secondary">Dashboard</Link>
            </div>
          </div>
          <aside className="card card-pad">
            <div className="price">{product.price === 0 ? "Free" : `Rs. ${product.price}`}</div>
            <p className="muted">{product.lessons} lessons</p>
            <p className="muted">{product.tests} tests</p>
            <p className="muted">{product.notes} notes</p>
            <hr />
            <p className="muted">Payment success ke baad server-side signature verify hoga aur enrollment auto create hoga.</p>
          </aside>
        </div>
      </section>
      <Footer />
    </main>
  );
}
