import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createPayment, PLANS, SUPPORTED_CURRENCIES } from "@/lib/payments/nowpayments";
import { z } from "zod/v4";

const createPaymentSchema = z.object({
  planId: z.enum(["CREATOR", "AGENCY"]),
  currency: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { planId, currency } = createPaymentSchema.parse(body);

    const plan = PLANS[planId];
    if (!plan || plan.priceUsd === 0) {
      return NextResponse.json(
        { error: "Invalid plan selection" },
        { status: 400 }
      );
    }

    // Validate currency is supported
    const supportedIds = SUPPORTED_CURRENCIES.map((c) => c.id);
    if (!supportedIds.includes(currency as typeof supportedIds[number])) {
      return NextResponse.json(
        { error: "Unsupported cryptocurrency" },
        { status: 400 }
      );
    }

    const orderId = `rp_${session.user.id}_${planId}_${Date.now()}`;

    const payment = await createPayment({
      priceAmount: plan.priceUsd,
      priceCurrency: "usd",
      payCurrency: currency,
      orderId,
      orderDescription: `RedditPulse ${plan.name} Plan — Monthly`,
    });

    return NextResponse.json({
      paymentId: payment.payment_id,
      payAddress: payment.pay_address,
      payAmount: payment.pay_amount,
      payCurrency: payment.pay_currency,
      priceAmount: payment.price_amount,
      priceCurrency: payment.price_currency,
      orderId: payment.order_id,
      expiresAt: payment.expiration_estimate_date,
      status: payment.payment_status,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    console.error("[Payments] Create error:", error);
    return NextResponse.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}
