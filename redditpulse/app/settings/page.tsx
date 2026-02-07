"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";
import {
  Activity,
  User,
  CreditCard,
  Bell,
  Key,
  Users,
  Save,
  Loader2,
  Shield,
  Copy,
  RefreshCw,
  Trash2,
  Plus,
  ArrowUpRight,
  Check,
} from "lucide-react";

type TabId = "account" | "subscription" | "notifications" | "api" | "accounts";

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  minPlan?: string;
}

const tabs: TabConfig[] = [
  { id: "account", label: "Account", icon: <User className="h-4 w-4" /> },
  {
    id: "subscription",
    label: "Subscription",
    icon: <CreditCard className="h-4 w-4" />,
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: <Bell className="h-4 w-4" />,
  },
  {
    id: "api",
    label: "API Keys",
    icon: <Key className="h-4 w-4" />,
    minPlan: "AGENCY",
  },
  {
    id: "accounts",
    label: "Tracked Accounts",
    icon: <Users className="h-4 w-4" />,
    minPlan: "CREATOR",
  },
];

const planColors: Record<string, string> = {
  FREE: "text-white/60 border-white/20",
  CREATOR: "text-[#FF4500] border-[#FF4500]/30 bg-[#FF4500]/10",
  AGENCY: "text-[#7C3AED] border-[#7C3AED]/30 bg-[#7C3AED]/10",
  ENTERPRISE: "text-amber-400 border-amber-400/30 bg-amber-400/10",
};

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("account");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Account form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Notification settings
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [discordWebhook, setDiscordWebhook] = useState("");
  const [telegramEnabled, setTelegramEnabled] = useState(false);

  // API key
  const [apiKey, setApiKey] = useState("");
  const [apiKeyCopied, setApiKeyCopied] = useState(false);

  // Tracked accounts
  const [trackedAccounts, setTrackedAccounts] = useState<string[]>([]);
  const [newAccountUsername, setNewAccountUsername] = useState("");

  useEffect(() => {
    if (session?.user) {
      setName(session.user.name || "");
      setEmail(session.user.email || "");
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060411]">
        <Loader2 className="h-8 w-8 animate-spin text-[#FF4500]" />
      </div>
    );
  }

  if (!session) {
    router.push("/login?callbackUrl=/settings");
    return null;
  }

  const userPlan = session.user.plan || "FREE";

  const handleSave = async () => {
    setSaving(true);
    // Simulated save — wire to actual API when ready
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleCopyApiKey = () => {
    if (apiKey) {
      navigator.clipboard.writeText(apiKey);
      setApiKeyCopied(true);
      setTimeout(() => setApiKeyCopied(false), 2000);
    }
  };

  const handleGenerateApiKey = () => {
    // Generate a random API key (would be server-side in production)
    const key = `rp_${Array.from({ length: 40 }, () =>
      "abcdefghijklmnopqrstuvwxyz0123456789".charAt(
        Math.floor(Math.random() * 36)
      )
    ).join("")}`;
    setApiKey(key);
  };

  const handleAddAccount = () => {
    if (newAccountUsername.trim() && !trackedAccounts.includes(newAccountUsername.trim())) {
      setTrackedAccounts([...trackedAccounts, newAccountUsername.trim()]);
      setNewAccountUsername("");
    }
  };

  const handleRemoveAccount = (username: string) => {
    setTrackedAccounts(trackedAccounts.filter((a) => a !== username));
  };

  return (
    <div className="min-h-screen bg-[#060411] text-white">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 pb-24 pt-24 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="mt-1 text-sm text-white/40">
            Manage your account, subscription, and preferences
          </p>
        </div>

        <div className="flex flex-col gap-8 md:flex-row">
          {/* Sidebar tabs */}
          <nav className="flex flex-row gap-1 md:w-48 md:flex-col md:flex-shrink-0">
            {tabs.map((tab) => {
              const isLocked =
                tab.minPlan &&
                !["AGENCY", "ENTERPRISE"].includes(userPlan) &&
                tab.minPlan === "AGENCY"
                  ? true
                  : tab.minPlan &&
                      !["CREATOR", "AGENCY", "ENTERPRISE"].includes(userPlan) &&
                      tab.minPlan === "CREATOR";

              return (
                <button
                  key={tab.id}
                  onClick={() => !isLocked && setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                    activeTab === tab.id
                      ? "bg-white/[0.06] text-white"
                      : isLocked
                        ? "cursor-not-allowed text-white/20"
                        : "text-white/50 hover:bg-white/[0.03] hover:text-white/70"
                  }`}
                >
                  {tab.icon}
                  <span className="hidden md:inline">{tab.label}</span>
                  {isLocked && (
                    <Shield className="ml-auto hidden h-3 w-3 text-white/20 md:block" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-md">
              {/* Account Settings */}
              {activeTab === "account" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold">Account Settings</h2>
                    <p className="text-sm text-white/40">
                      Update your profile information
                    </p>
                  </div>
                  <Separator className="bg-white/10" />

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm text-white/70">Name</Label>
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-white/70">Email</Label>
                      <Input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        type="email"
                        className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                      />
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-2">
                      <Label className="text-sm text-white/70">
                        Current Password
                      </Label>
                      <Input
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        type="password"
                        placeholder="Enter current password"
                        className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm text-white/70">
                        New Password
                      </Label>
                      <Input
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        type="password"
                        placeholder="Min 8 characters"
                        className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]"
                  >
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : saved ? (
                      <Check className="mr-2 h-4 w-4" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    {saving ? "Saving..." : saved ? "Saved!" : "Save Changes"}
                  </Button>
                </div>
              )}

              {/* Subscription Management */}
              {activeTab === "subscription" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold">Subscription</h2>
                    <p className="text-sm text-white/40">
                      Manage your plan and billing
                    </p>
                  </div>
                  <Separator className="bg-white/10" />

                  {/* Current plan */}
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white/40">
                            Current Plan
                          </span>
                          <Badge className={planColors[userPlan]}>
                            {userPlan}
                          </Badge>
                        </div>
                        <p className="mt-1 text-2xl font-bold">
                          {userPlan === "FREE"
                            ? "Free"
                            : userPlan === "CREATOR"
                              ? "$49/mo"
                              : "$99/mo"}
                        </p>
                      </div>
                      <Activity className="h-10 w-10 text-white/10" />
                    </div>
                  </div>

                  {/* Upgrade/downgrade buttons */}
                  <div className="flex flex-wrap gap-3">
                    {userPlan !== "CREATOR" && (
                      <Link href="/pricing">
                        <Button className="bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]">
                          <ArrowUpRight className="mr-2 h-4 w-4" />
                          {userPlan === "FREE"
                            ? "Upgrade to Creator"
                            : "Switch to Creator"}
                        </Button>
                      </Link>
                    )}
                    {userPlan !== "AGENCY" && (
                      <Link href="/pricing">
                        <Button className="bg-[#7C3AED] font-semibold text-white hover:bg-[#6D28D9]">
                          <ArrowUpRight className="mr-2 h-4 w-4" />
                          {userPlan === "FREE"
                            ? "Upgrade to Agency"
                            : "Switch to Agency"}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              )}

              {/* Notification Preferences */}
              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold">Notifications</h2>
                    <p className="text-sm text-white/40">
                      Choose how you receive alerts
                    </p>
                  </div>
                  <Separator className="bg-white/10" />

                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">Email Alerts</p>
                        <p className="text-sm text-white/40">
                          Receive removal & shadowban alerts via email
                        </p>
                      </div>
                      <Switch
                        checked={emailAlerts}
                        onCheckedChange={setEmailAlerts}
                      />
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-white">
                            Discord Webhook
                          </p>
                          <p className="text-sm text-white/40">
                            Send alerts to a Discord channel
                          </p>
                        </div>
                      </div>
                      <Input
                        value={discordWebhook}
                        onChange={(e) => setDiscordWebhook(e.target.value)}
                        placeholder="https://discord.com/api/webhooks/..."
                        className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                      />
                    </div>

                    <Separator className="bg-white/10" />

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-white">Telegram</p>
                        <p className="text-sm text-white/40">
                          Receive alerts via Telegram bot
                        </p>
                      </div>
                      <Switch
                        checked={telegramEnabled}
                        onCheckedChange={setTelegramEnabled}
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]"
                  >
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : saved ? (
                      <Check className="mr-2 h-4 w-4" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    {saving
                      ? "Saving..."
                      : saved
                        ? "Saved!"
                        : "Save Preferences"}
                  </Button>
                </div>
              )}

              {/* API Keys */}
              {activeTab === "api" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold">API Keys</h2>
                    <p className="text-sm text-white/40">
                      Manage API access for integrations
                    </p>
                  </div>
                  <Separator className="bg-white/10" />

                  {userPlan !== "AGENCY" && userPlan !== "ENTERPRISE" ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center">
                      <Shield className="mx-auto mb-3 h-10 w-10 text-white/20" />
                      <p className="font-medium text-white/60">
                        API access requires Agency plan
                      </p>
                      <Link href="/pricing">
                        <Button className="mt-4 bg-[#7C3AED] font-semibold text-white hover:bg-[#6D28D9]">
                          Upgrade to Agency
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {apiKey ? (
                        <div className="space-y-2">
                          <Label className="text-sm text-white/70">
                            Your API Key
                          </Label>
                          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                            <code className="flex-1 truncate text-sm text-[#FF4500]">
                              {apiKey}
                            </code>
                            <button
                              onClick={handleCopyApiKey}
                              className="rounded p-1 transition-colors hover:bg-white/10"
                            >
                              {apiKeyCopied ? (
                                <Check className="h-4 w-4 text-emerald-400" />
                              ) : (
                                <Copy className="h-4 w-4 text-white/40" />
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-white/30">
                            Keep this key secret. Do not share it publicly.
                          </p>
                        </div>
                      ) : (
                        <p className="text-sm text-white/40">
                          No API key generated yet.
                        </p>
                      )}

                      <Button
                        onClick={handleGenerateApiKey}
                        variant="outline"
                        className="border-white/10 bg-white/[0.03] text-white hover:bg-white/[0.06]"
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        {apiKey ? "Regenerate Key" : "Generate API Key"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Tracked Accounts */}
              {activeTab === "accounts" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold">Tracked Accounts</h2>
                    <p className="text-sm text-white/40">
                      Reddit accounts you&apos;re monitoring
                    </p>
                  </div>
                  <Separator className="bg-white/10" />

                  {userPlan === "FREE" ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center">
                      <Users className="mx-auto mb-3 h-10 w-10 text-white/20" />
                      <p className="font-medium text-white/60">
                        Account tracking requires Creator plan
                      </p>
                      <Link href="/pricing">
                        <Button className="mt-4 bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]">
                          Upgrade to Creator
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <>
                      {/* Add account */}
                      <div className="flex gap-2">
                        <Input
                          value={newAccountUsername}
                          onChange={(e) => setNewAccountUsername(e.target.value)}
                          placeholder="u/username"
                          className="border-white/10 bg-white/[0.03] text-white placeholder:text-white/30 focus:border-[#FF4500]/50"
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleAddAccount()
                          }
                        />
                        <Button
                          onClick={handleAddAccount}
                          className="bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add
                        </Button>
                      </div>

                      <div className="text-xs text-white/30">
                        {trackedAccounts.length} /{" "}
                        {userPlan === "AGENCY" ? 30 : 5} accounts used
                      </div>

                      {/* Account list */}
                      <div className="space-y-2">
                        {trackedAccounts.length === 0 ? (
                          <p className="py-8 text-center text-sm text-white/30">
                            No accounts tracked yet. Add one above.
                          </p>
                        ) : (
                          trackedAccounts.map((username) => (
                            <div
                              key={username}
                              className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3"
                            >
                              <span className="text-sm font-medium text-white/80">
                                u/{username}
                              </span>
                              <button
                                onClick={() => handleRemoveAccount(username)}
                                className="rounded p-1 text-white/30 transition-colors hover:bg-red-500/10 hover:text-red-400"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
