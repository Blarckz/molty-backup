import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getPaymentStatus } from "@/lib/payments/nowpayments";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const paymentId = req.nextUrl.searchParams.get("id");
    if (!paymentId) {
      return NextResponse.json(
        { error: "Payment ID is required" },
        { status: 400 }
      );
    }

    const status = await getPaymentStatus(Number(paymentId));

    return NextResponse.json({
      paymentId: status.payment_id,
      status: status.payment_status,
      payAddress: status.pay_address,
      payAmount: status.pay_amount,
      actuallyPaid: status.actually_paid,
      payCurrency: status.pay_currency,
      priceAmount: status.price_amount,
      priceCurrency: status.price_currency,
    });
  } catch (error) {
    console.error("[Payments] Status error:", error);
    return NextResponse.json(
      { error: "Failed to get payment status" },
      { status: 500 }
    );
  }
}
