import { NextResponse } from "next/server";

import { recordPurchase } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/lemonsqueezy";

interface StripeEventLike {
  id?: string;
  type?: string;
  created?: number;
  data?: {
    object?: {
      id?: string;
      customer_email?: string;
      customer_details?: {
        email?: string;
      };
    };
  };
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  const verified = await verifyWebhookSignature(body, signature);
  if (!verified) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let event: StripeEventLike;
  try {
    event = JSON.parse(body) as StripeEventLike;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "invoice.paid") {
    const email =
      event.data?.object?.customer_details?.email ?? event.data?.object?.customer_email ?? undefined;

    if (email) {
      await recordPurchase({
        id: event.id ?? event.data?.object?.id ?? email,
        email,
        source: "stripe-webhook",
        purchasedAt: event.created ? new Date(event.created * 1000).toISOString() : new Date().toISOString()
      });
    }
  }

  return NextResponse.json({ received: true });
}
