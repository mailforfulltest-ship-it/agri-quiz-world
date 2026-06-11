import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { products } from "@/lib/sample-data";
import { CheckoutClient } from "./CheckoutClient";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product: productId } = await searchParams;
  const product = products.find((item) => item.id === productId) ?? products.find((item) => item.price > 0);

  return (
    <main className="shell">
      <SiteHeader />
      <section className="page">
        <div className="card card-pad">
          <span className="tag green">Razorpay Checkout</span>
          <h1>Secure Payment</h1>
          <p className="muted">
            Product: {product?.title ?? "selected course"}. Payment success ke baad server signature verify karega aur enrollment automatic create hoga.
          </p>
          {product ? <CheckoutClient product={product} /> : <Link href="/courses" className="btn">Select Course</Link>}
        </div>
      </section>
    </main>
  );
}
