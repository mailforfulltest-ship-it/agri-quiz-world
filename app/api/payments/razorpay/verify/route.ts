import { NextResponse } from "next/server";
import { verifyRazorpaySignature } from "@/lib/razorpay";
import { getSupabaseAdminClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const body = await request.json();
  const valid = verifyRazorpaySignature({
    orderId: body.razorpay_order_id,
    paymentId: body.razorpay_payment_id,
    signature: body.razorpay_signature
  });

  if (!valid) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const supabase = getSupabaseAdminClient();
  if (supabase && body.user_id && body.product_id) {
    await supabase.from("enrollments").insert({
      user_id: body.user_id,
      product_id: body.product_id,
      payment_id: body.razorpay_payment_id,
      status: "active"
    });
  }

  return NextResponse.json({ success: true, message: "Payment verified and access unlocked." });
}
