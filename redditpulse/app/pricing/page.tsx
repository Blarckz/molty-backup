"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Check,
  X,
  Zap,
  Bitcoin,
  Copy,
  ExternalLink,
  Loader2,
  ArrowLeft,
  Shield,
  Clock,
  QrCode,
} from "lucide-react";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

interface PlanTier {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: { text: string; included: boolean }[];
  cta: string;
  popular?: boolean;
  gradient: string;
}

const plans: PlanTier[] = [
  {
    id: "FREE",
    name: "Free",
    price: 0,
    period: "forever",
    description: "Try RedditPulse with basic analytics",
    features: [
      { text: "1 account scan per day", included: true },
      { text: "Shadowban checker", included: true },
      { text: "Subreddit explorer (limited)", included: true },
      { text: "RTS preview score", included: true },
      { text: "Multi-account dashboard", included: false },
      { text: "Removal detection", included: false },
      { text: "RedGIFs analytics", included: false },
      { text: "Real-time alerts", included: false },
    ],
    cta: "Get Started Free",
    gradient: "from-white/10 to-white/5",
  },
  {
    id: "CREATOR",
    name: "Creator",
    price: 49,
    period: "/mo",
    description: "For serious Reddit creators",
    features: [
      { text: "5 tracked accounts", included: true },
      { text: "Multi-account dashboard", included: true },
      { text: "Percentile rankings", included: true },
      { text: "Karma velocity tracking", included: true },
      { text: "RedGIFs view analytics", included: true },
      { text: "Post removal detection", included: true },
      { text: "Real-time alerts", included: true },
      { text: "Subreddit intelligence", included: true },
    ],
    cta: "Pay with Crypto",
    popular: true,
    gradient: "from-[#FF4500]/20 to-[#7C3AED]/20",
  },
  {
    id: "AGENCY",
    name: "Agency",
    price: 99,
    period: "/mo",
    description: "For teams & agencies managing multiple accounts",
    features: [
      { text: "30 tracked accounts", included: true },
      { text: "Everything in Creator", included: true },
      { text: "Revenue attribution", included: true },
      { text: "Full API access", included: true },
      { text: "Team management", included: true },
      { text: "Custom reports", included: true },
      { text: "Dedicated support", included: true },
      { text: "Priority processing", included: true },
    ],
    cta: "Pay with Crypto",
    gradient: "from-[#7C3AED]/20 to-purple-600/20",
  },
];

const cryptoCurrencies = [
  { id: "btc", name: "Bitcoin", symbol: "BTC", color: "#F7931A" },
  { id: "eth", name: "Ethereum", symbol: "ETH", color: "#627EEA" },
  { id: "usdttrc20", name: "USDT", symbol: "USDT", color: "#26A17B" },
  { id: "usdcsol", name: "USDC", symbol: "USDC", color: "#2775CA" },
  { id: "sol", name: "Solana", symbol: "SOL", color: "#9945FF" },
];

interface PaymentInfo {
  paymentId: number;
  payAddress: string;
  payAmount: number;
  payCurrency: string;
  priceAmount: number;
  priceCurrency: string;
  expiresAt: string;
  status: string;
}

export default function PricingPage() {
  const { data: session } = useSession();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSelectPlan = (planId: string) => {
    if (planId === "FREE") {
      window.location.href = "/register";
      return;
    }
    if (!session) {
      window.location.href = `/login?callbackUrl=/pricing`;
      return;
    }
    setSelectedPlan(planId);
    setSelectedCurrency(null);
    setPayment(null);
    setError("");
  };

  const handleCreatePayment = async (currency: string) => {
    if (!selectedPlan) return;
    setSelectedCurrency(currency);
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan,
          currency,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create payment");
        return;
      }

      setPayment(data);
    } catch {
      setError("Failed to create payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAddress = () => {
    if (payment?.payAddress) {
      navigator.clipboard.writeText(payment.payAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#060411] text-white">
      <Navbar />

      {/* Ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-[#FF4500]/5 blur-[150px]" />
      </div>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16 text-center">
          <Badge className="mb-4 border-[#FF4500]/20 bg-[#FF4500]/10 text-[#FF4500]">
            <Bitcoin className="mr-1 h-3 w-3" />
            Pay with Crypto — BTC, ETH, USDT, USDC, SOL
          </Badge>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Simple, transparent{" "}
            <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">
              pricing
            </span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white/50">
            No credit cards. No subscriptions traps. Pay month-to-month with
            cryptocurrency. Cancel anytime.
          </p>
        </div>

        {/* Payment modal */}
        {selectedPlan && (
          <div className="mb-12">
            <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  {payment ? "Send Payment" : "Select Cryptocurrency"}
                </h3>
                <button
                  onClick={() => {
                    setSelectedPlan(null);
                    setPayment(null);
                  }}
                  className="text-white/40 transition-colors hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {!payment ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {cryptoCurrencies.map((crypto) => (
                    <button
                      key={crypto.id}
                      onClick={() => handleCreatePayment(crypto.id)}
                      disabled={loading && selectedCurrency === crypto.id}
                      className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50"
                    >
                      {loading && selectedCurrency === crypto.id ? (
                        <Loader2 className="h-6 w-6 animate-spin text-white/40" />
                      ) : (
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold"
                          style={{
                            backgroundColor: `${crypto.color}20`,
                            color: crypto.color,
                          }}
                        >
                          {crypto.symbol[0]}
                        </div>
                      )}
                      <span className="text-sm font-medium text-white/80">
                        {crypto.symbol}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Payment amount */}
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <div className="mb-2 text-sm text-white/40">
                      Send exactly:
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-white">
                        {payment.payAmount}
                      </span>
                      <span className="text-sm font-medium text-white/60 uppercase">
                        {payment.payCurrency}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-white/40">
                      ≈ ${payment.priceAmount} USD
                    </div>
                  </div>

                  {/* QR Code placeholder */}
                  <div className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-6">
                    <div className="flex h-40 w-40 items-center justify-center rounded-xl border-2 border-dashed border-white/20 bg-white p-2">
                      <QrCode className="h-24 w-24 text-gray-800" />
                    </div>
                    <p className="text-xs text-white/40">
                      Scan QR code or copy address below
                    </p>
                  </div>

                  {/* Wallet address */}
                  <div className="space-y-2">
                    <div className="text-sm text-white/40">
                      Payment address:
                    </div>
                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                      <code className="flex-1 truncate text-sm text-[#FF4500]">
                        {payment.payAddress}
                      </code>
                      <button
                        onClick={handleCopyAddress}
                        className="flex-shrink-0 rounded p-1 transition-colors hover:bg-white/10"
                      >
                        <Copy className="h-4 w-4 text-white/40" />
                      </button>
                    </div>
                    {copied && (
                      <p className="text-xs text-emerald-400">
                        ✓ Address copied!
                      </p>
                    )}
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-3">
                    <Clock className="h-4 w-4 flex-shrink-0 text-amber-400" />
                    <div>
                      <p className="text-sm font-medium text-amber-400">
                        Waiting for payment...
                      </p>
                      <p className="text-xs text-amber-400/60">
                        Your plan will activate automatically once confirmed on
                        the blockchain.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]"
                      onClick={() => {
                        setPayment(null);
                        setSelectedCurrency(null);
                      }}
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Change currency
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 border-white/10 bg-white/[0.03] text-white/70 hover:bg-white/[0.06]"
                      onClick={() =>
                        window.open(
                          `https://nowpayments.io/payment/?iid=${payment.paymentId}`,
                          "_blank"
                        )
                      }
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      NOWPayments page
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pricing cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl border bg-gradient-to-b ${plan.gradient} p-8 backdrop-blur-md transition-all ${
                plan.popular
                  ? "border-[#FF4500]/30 shadow-lg shadow-[#FF4500]/10"
                  : "border-white/10 hover:border-white/20"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="border-[#FF4500]/30 bg-[#FF4500] px-4 font-semibold text-white">
                    <Zap className="mr-1 h-3 w-3" />
                    Most Popular
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-white">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-white/40">
                  {plan.description}
                </p>
                <div className="mt-4 flex items-baseline gap-1">
                  {plan.price === 0 ? (
                    <span className="text-4xl font-bold text-white">Free</span>
                  ) : (
                    <>
                      <span className="text-4xl font-bold text-white">
                        ${plan.price}
                      </span>
                      <span className="text-sm text-white/40">
                        {plan.period}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <ul className="mb-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature.text} className="flex items-start gap-3">
                    {feature.included ? (
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 flex-shrink-0 text-white/20" />
                    )}
                    <span
                      className={`text-sm ${feature.included ? "text-white/70" : "text-white/30"}`}
                    >
                      {feature.text}
                    </span>
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handleSelectPlan(plan.id)}
                className={`w-full font-semibold ${
                  plan.popular
                    ? "bg-[#FF4500] text-white hover:bg-[#FF5722]"
                    : plan.id === "AGENCY"
                      ? "bg-[#7C3AED] text-white hover:bg-[#6D28D9]"
                      : "border border-white/10 bg-white/[0.05] text-white hover:bg-white/[0.1]"
                }`}
                disabled={session?.user?.plan === plan.id}
              >
                {session?.user?.plan === plan.id ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Current Plan
                  </>
                ) : plan.price > 0 ? (
                  <>
                    <Bitcoin className="mr-2 h-4 w-4" />
                    {plan.cta}
                  </>
                ) : (
                  plan.cta
                )}
              </Button>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-center">
          <div className="flex items-center gap-2 text-white/30">
            <Shield className="h-5 w-5" />
            <span className="text-sm">Secure crypto payments</span>
          </div>
          <div className="flex items-center gap-2 text-white/30">
            <Clock className="h-5 w-5" />
            <span className="text-sm">Instant activation</span>
          </div>
          <div className="flex items-center gap-2 text-white/30">
            <Bitcoin className="h-5 w-5" />
            <span className="text-sm">BTC, ETH, USDT, USDC, SOL</span>
          </div>
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-24 max-w-2xl">
          <h2 className="mb-8 text-center text-2xl font-bold">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "Why crypto-only?",
                a: "Privacy is core to RedditPulse. Crypto payments mean no personal financial data is tied to your account. We accept Bitcoin, Ethereum, USDT, USDC, and Solana.",
              },
              {
                q: "How fast is activation?",
                a: "Your plan activates as soon as the blockchain confirms your transaction. For most currencies, this is 1-15 minutes.",
              },
              {
                q: "Can I upgrade/downgrade anytime?",
                a: "Yes. Upgrade instantly by paying the difference. Downgrade takes effect at the end of your billing period.",
              },
              {
                q: "What happens when my plan expires?",
                a: "You keep your data, but lose access to premium features. You can renew anytime.",
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
              >
                <h3 className="font-semibold text-white">{faq.q}</h3>
                <p className="mt-2 text-sm text-white/50">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
