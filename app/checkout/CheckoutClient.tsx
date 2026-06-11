"use client";

import { useState } from "react";
import Link from "next/link";
import type { products } from "@/lib/sample-data";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type Product = (typeof products)[number];

export function CheckoutClient({ product }: { product: Product }) {
  const [status, setStatus] = useState("Ready for payment");

  async function loadRazorpayScript() {
    if (window.Razorpay) return true;
    return new Promise<boolean>((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function startPayment() {
    setStatus("Creating Razorpay order...");
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setStatus("Razorpay checkout script load nahi ho paya.");
      return;
    }

    const orderResponse = await fetch("/api/payments/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: product.price, productId: product.id })
    });
    const order = await orderResponse.json();
    if (!orderResponse.ok) {
      setStatus(order.error ?? "Order create nahi ho paya.");
      return;
    }

    const checkout = new window.Razorpay!({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: "Agri Learning Point",
      description: product.title,
      order_id: order.id,
      handler: async (response: Record<string, string>) => {
        setStatus("Verifying payment...");
        const verifyResponse = await fetch("/api/payments/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...response,
            product_id: product.id
          })
        });
        const verify = await verifyResponse.json();
        setStatus(verify.message ?? verify.error ?? "Payment verification completed.");
      },
      theme: { color: "#217a45" }
    });

    checkout.open();
  }

  return (
    <div className="form">
      <div className="price">Rs. {product.price}</div>
      <div className="hero-actions">
        <button className="btn" type="button" onClick={startPayment}>Pay with Razorpay</button>
        <Link href="/dashboard" className="btn secondary">Go Dashboard</Link>
      </div>
      <p className="muted">{status}</p>
    </div>
  );
}
