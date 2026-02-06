/**
 * NOWPayments.io Integration
 *
 * REST API docs: https://documenter.getpostman.com/view/7907941/S1a32n38
 */

import { createHmac } from "crypto";

const API_BASE = "https://api.nowpayments.io/v1";

function getApiKey(): string {
  const key = process.env.NOWPAYMENTS_API_KEY;
  if (!key) throw new Error("NOWPAYMENTS_API_KEY is not set");
  return key;
}

function getIpnSecret(): string {
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  if (!secret) throw new Error("NOWPAYMENTS_IPN_SECRET is not set");
  return secret;
}

function headers(): HeadersInit {
  return {
    "x-api-key": getApiKey(),
    "Content-Type": "application/json",
  };
}

// ── Plan Definitions ──────────────────────────────────────────────

export interface PlanConfig {
  id: string;
  name: string;
  priceUsd: number;
  maxAccounts: number;
  features: string[];
}

export const PLANS: Record<string, PlanConfig> = {
  FREE: {
    id: "FREE",
    name: "Free",
    priceUsd: 0,
    maxAccounts: 0, // 1 scan/day, no tracked accounts
    features: [
      "1 scan per day",
      "Subreddit explorer (limited)",
      "Shadowban checker",
      "RTS preview",
    ],
  },
  CREATOR: {
    id: "CREATOR",
    name: "Creator",
    priceUsd: 49,
    maxAccounts: 5,
    features: [
      "5 tracked accounts",
      "Multi-account dashboard",
      "Percentile rankings",
      "Karma velocity tracking",
      "RedGIFs analytics",
      "Post removal detection",
      "Real-time alerts",
      "Subreddit intelligence",
      "Priority support",
    ],
  },
  AGENCY: {
    id: "AGENCY",
    name: "Agency",
    priceUsd: 99,
    maxAccounts: 30,
    features: [
      "30 tracked accounts",
      "Everything in Creator",
      "Revenue attribution",
      "API access",
      "Team management",
      "Custom reports",
      "Dedicated support",
    ],
  },
};

// ── Supported Currencies ──────────────────────────────────────────

export const SUPPORTED_CURRENCIES = [
  { id: "btc", name: "Bitcoin", symbol: "BTC", icon: "₿" },
  { id: "eth", name: "Ethereum", symbol: "ETH", icon: "Ξ" },
  { id: "usdttrc20", name: "Tether (TRC20)", symbol: "USDT", icon: "₮" },
  { id: "usdterc20", name: "Tether (ERC20)", symbol: "USDT", icon: "₮" },
  { id: "usdcsol", name: "USD Coin (SOL)", symbol: "USDC", icon: "$" },
  { id: "sol", name: "Solana", symbol: "SOL", icon: "◎" },
] as const;

// ── Types ─────────────────────────────────────────────────────────

export interface CreatePaymentParams {
  priceAmount: number;
  priceCurrency?: string; // default "usd"
  payCurrency: string; // e.g. "btc", "eth", "usdttrc20"
  orderId: string;
  orderDescription?: string;
  ipnCallbackUrl?: string;
}

export interface PaymentResponse {
  payment_id: number;
  payment_status: string;
  pay_address: string;
  pay_amount: number;
  pay_currency: string;
  price_amount: number;
  price_currency: string;
  order_id: string;
  order_description: string;
  purchase_id: number;
  created_at: string;
  updated_at: string;
  expiration_estimate_date: string;
}

export interface PaymentStatus {
  payment_id: number;
  payment_status: string;
  pay_address: string;
  pay_amount: number;
  actually_paid: number;
  pay_currency: string;
  price_amount: number;
  price_currency: string;
  order_id: string;
  outcome_amount: number;
  outcome_currency: string;
}

export interface IpnPayload {
  payment_id: number;
  payment_status: string;
  pay_address: string;
  price_amount: number;
  price_currency: string;
  pay_amount: number;
  actually_paid: number;
  pay_currency: string;
  order_id: string;
  order_description: string;
  purchase_id: number;
  outcome_amount: number;
  outcome_currency: string;
  [key: string]: unknown;
}

// ── API Functions ─────────────────────────────────────────────────

/**
 * Create a one-time payment invoice
 */
export async function createPayment(
  params: CreatePaymentParams
): Promise<PaymentResponse> {
  const response = await fetch(`${API_BASE}/payment`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      price_amount: params.priceAmount,
      price_currency: params.priceCurrency || "usd",
      pay_currency: params.payCurrency,
      order_id: params.orderId,
      order_description: params.orderDescription || "",
      ipn_callback_url:
        params.ipnCallbackUrl ||
        `${process.env.NEXT_PUBLIC_APP_URL || "https://redditpulse.com"}/api/payments/webhook`,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      `NOWPayments create payment failed: ${response.status} ${JSON.stringify(error)}`
    );
  }

  return response.json();
}

/**
 * Get payment status by payment ID
 */
export async function getPaymentStatus(
  paymentId: number
): Promise<PaymentStatus> {
  const response = await fetch(`${API_BASE}/payment/${paymentId}`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      `NOWPayments get status failed: ${response.status} ${JSON.stringify(error)}`
    );
  }

  return response.json();
}

/**
 * Get minimum payment amount for a currency pair
 */
export async function getMinimumAmount(
  currencyFrom: string,
  currencyTo: string = "usd"
): Promise<{ min_amount: number }> {
  const response = await fetch(
    `${API_BASE}/min-amount?currency_from=${currencyFrom}&currency_to=${currencyTo}`,
    {
      method: "GET",
      headers: headers(),
    }
  );

  if (!response.ok) {
    throw new Error(`NOWPayments min amount failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Get estimated price for amount in a given currency
 */
export async function getEstimatedPrice(
  amount: number,
  currencyFrom: string = "usd",
  currencyTo: string = "btc"
): Promise<{ estimated_amount: number }> {
  const response = await fetch(
    `${API_BASE}/estimate?amount=${amount}&currency_from=${currencyFrom}&currency_to=${currencyTo}`,
    {
      method: "GET",
      headers: headers(),
    }
  );

  if (!response.ok) {
    throw new Error(`NOWPayments estimate failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Verify IPN webhook signature (HMAC-SHA512)
 */
export function verifyIpnSignature(
  payload: IpnPayload,
  signature: string
): boolean {
  const secret = getIpnSecret();

  // Sort payload keys alphabetically and create sorted object
  const sortedPayload = Object.keys(payload)
    .sort()
    .reduce(
      (acc, key) => {
        acc[key] = payload[key];
        return acc;
      },
      {} as Record<string, unknown>
    );

  const hmac = createHmac("sha512", secret);
  hmac.update(JSON.stringify(sortedPayload));
  const calculatedSignature = hmac.digest("hex");

  return calculatedSignature === signature;
}

/**
 * Get available currencies
 */
export async function getAvailableCurrencies(): Promise<{
  currencies: string[];
}> {
  const response = await fetch(`${API_BASE}/currencies`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    throw new Error(`NOWPayments currencies failed: ${response.status}`);
  }

  return response.json();
}
