import { NextRequest, NextResponse } from "next/server";
import { verifyIpnSignature, type IpnPayload } from "@/lib/payments/nowpayments";
import { prisma } from "@/lib/db";

/**
 * NOWPayments IPN Webhook Handler
 *
 * Verifies HMAC-SHA512 signature and updates user subscription.
 * Payment statuses: waiting, confirming, confirmed, sending, partially_paid, finished, failed, refunded, expired
 */
export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get("x-nowpayments-sig");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    const payload: IpnPayload = await req.json();

    // Verify HMAC signature
    const isValid = verifyIpnSignature(payload, signature);
    if (!isValid) {
      console.error("[IPN] Invalid signature for payment:", payload.payment_id);
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 403 }
      );
    }

    console.log(
      `[IPN] Payment ${payload.payment_id} status: ${payload.payment_status}`,
      { orderId: payload.order_id, amount: payload.actually_paid }
    );

    // Parse order ID: rp_{userId}_{planId}_{timestamp}
    const orderParts = payload.order_id?.split("_");
    if (!orderParts || orderParts.length < 4 || orderParts[0] !== "rp") {
      console.error("[IPN] Invalid order_id format:", payload.order_id);
      return NextResponse.json({ ok: true }); // Acknowledge but don't process
    }

    const userId = orderParts[1];
    const planId = orderParts[2] as "CREATOR" | "AGENCY";

    // Handle payment completion
    if (
      payload.payment_status === "finished" ||
      payload.payment_status === "confirmed"
    ) {
      // Upgrade user plan
      await prisma.user.update({
        where: { id: userId },
        data: {
          plan: planId,
          cryptoCustomerId: String(payload.purchase_id),
          cryptoSubscriptionId: String(payload.payment_id),
        },
      });

      console.log(
        `[IPN] User ${userId} upgraded to ${planId} via payment ${payload.payment_id}`
      );
    }

    // Handle failed/expired payments
    if (
      payload.payment_status === "failed" ||
      payload.payment_status === "expired"
    ) {
      console.log(
        `[IPN] Payment ${payload.payment_id} ${payload.payment_status} for user ${userId}`
      );
      // Don't downgrade — they keep current plan until it expires
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[IPN] Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
