/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Flame, 
  Sparkles, 
  Trash2, 
  ShieldAlert, 
  Coins, 
  RefreshCw, 
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  TrendingDown,
  Lightbulb,
  BellRing,
  Smartphone,
  CheckCircle,
  AlertTriangle,
  ArrowRight
} from "lucide-react";
import { Transaction, CategoryBudget, UserConfig, Goal } from "../types";
import BusterAvatar from "./BusterAvatar";

interface DashboardProps {
  userConfig: UserConfig;
  onUpdateUserConfig: (config: UserConfig) => void;
  transactions: Transaction[];
  onAddTransaction: (newTx: Omit<Transaction, "id" | "createdAt" | "roast">) => void;
  onDeleteTransaction: (id: string) => void;
  onRegenerateRoast: (id: string) => void;
  isRegenerating: boolean;
  appStatus: "good" | "warning" | "danger";
  weeklyBudget: number;
  onUpdateWeeklyBudget: (limit: number) => void;
}

const CATEGORY_PRESETS = [
  { name: "Coffee", emoji: "☕" },
  { name: "Dining", emoji: "🍔" },
  { name: "Shopping", emoji: "🛍️" },
  { name: "Entertainment", emoji: "🎮" },
  { name: "Transport", emoji: "🚗" },
  { name: "Services", emoji: "📺" },
  { name: "Others", emoji: "⚙️" },
];

export default function Dashboard({
  userConfig,
  onUpdateUserConfig,
  transactions,
  onAddTransaction,
  onDeleteTransaction,
  onRegenerateRoast,
  isRegenerating,
  appStatus,
  weeklyBudget,
  onUpdateWeeklyBudget,
}: DashboardProps) {
  // Simple overall stats
  const totalLeakCount = transactions.length;
  const totalSumSpent = transactions.reduce((acc, tx) => acc + tx.amount, 0);
  const averageExpenditure = totalLeakCount > 0 ? (totalSumSpent / totalLeakCount) : 0;

  // Form states
  const [amount, setAmount] = useState("");
  const [merchant, setMerchant] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Coffee");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  // Coffee Projection Alert Modal State
  const [coffeeProjection, setCoffeeProjection] = useState<{
    amount: number;
    weekly: number;
    yearly: number;
    merchant: string;
  } | null>(null);

  // Weekly Calculations
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const currentWeekTransactions = transactions.filter(tx => new Date(tx.date).getTime() >= oneWeekAgo);
  const totalSpentThisWeek = currentWeekTransactions.reduce((acc, tx) => acc + tx.amount, 0);
  const totalLeakCountThisWeek = currentWeekTransactions.length;

  const getWeeklyPeriodSpend = (daysAgoStart: number, daysAgoEnd: number) => {
    const now = Date.now();
    const startTime = now - daysAgoEnd * 24 * 60 * 60 * 1000;
    const endTime = now - daysAgoStart * 24 * 60 * 60 * 1000;
    
    return transactions
      .filter((tx) => {
        const txTime = new Date(tx.date).getTime();
        return txTime >= startTime && txTime < endTime;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  };

  const week5Spend = getWeeklyPeriodSpend(0, 7);   // last 7 days (current week)
  const week4Spend = getWeeklyPeriodSpend(7, 14);  // 7-14 days ago
  const week3Spend = getWeeklyPeriodSpend(14, 21); // 14-21 days ago
  const week2Spend = getWeeklyPeriodSpend(21, 28); // 21-28 days ago
  const week1Spend = getWeeklyPeriodSpend(28, 35); // 28-35 days ago

  const weeklyHistoryData = [
    { label: "Wk 1", amount: week1Spend, desc: "4 weeks ago" },
    { label: "Wk 2", amount: week2Spend, desc: "3 weeks ago" },
    { label: "Wk 3", amount: week3Spend, desc: "2 weeks ago" },
    { label: "Wk 4", amount: week4Spend, desc: "1 week ago" },
    { label: "Wk 5", amount: week5Spend, desc: "Current Week", isCurrent: true },
  ];

  const maxSpendVal = Math.max(...weeklyHistoryData.map(w => w.amount), weeklyBudget, 100);
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(4);

  // Simulated Push Notifications List
  const [incomingNotifications, setIncomingNotifications] = useState([
    {
      id: "notif-1",
      bank: "Apple Pay 💳",
      merchant: "Blue Bottle Coffee",
      amount: 6.80,
      category: "Coffee",
      time: "Just now",
      details: "Visa ending in •••• 9012",
      ingested: false,
    },
    {
      id: "notif-2",
      bank: "Chase Alert 🏦",
      merchant: "Zara Retail Soho",
      amount: 145.00,
      category: "Shopping",
      time: "12 mins ago",
      details: "Visa Debit auth",
      ingested: false,
    },
    {
      id: "notif-3",
      bank: "Monzo Card 💳",
      merchant: "Starbucks Reserved",
      amount: 8.40,
      category: "Coffee",
      time: "30 mins ago",
      details: "Apple Watch transaction",
      ingested: false,
    },
    {
      id: "notif-4",
      bank: "Capital One 🏦",
      merchant: "Acme Gourmet Burger",
      amount: 32.50,
      category: "Dining",
      time: "1 hr ago",
      details: "Dining post-auth",
      ingested: false,
    },
    {
      id: "notif-5",
      bank: "Apple Pay 💳",
      merchant: "Gucci Outlet Belt Shop",
      amount: 480.00,
      category: "Shopping",
      time: "2 hrs ago",
      details: "Signature Verified",
      ingested: false,
    },
    {
      id: "notif-6",
      bank: "Chase Alert 🏦",
      merchant: "Philz Espresso",
      amount: 7.20,
      category: "Coffee",
      time: "Yesterday",
      details: "Debit post-auth",
      ingested: false,
    }
  ]);

  // Handle generalized transaction submission wrapper
  const triggerAddTransaction = (txData: {
    amount: number;
    merchant: string;
    category: string;
    note?: string;
    recurrence: "one-time" | "daily" | "weekly" | "monthly" | "unknown";
    date: string;
  }) => {
    onAddTransaction({
      amount: txData.amount,
      merchant: txData.merchant,
      category: txData.category,
      note: txData.note || "",
      recurrence: txData.recurrence,
      date: txData.date,
    });

    // If it is a coffee purchase, trigger the live warning projection modal directly!
    if (txData.category === "Coffee") {
      const amt = txData.amount;
      setCoffeeProjection({
        amount: amt,
        weekly: Math.round(amt * 7),
        yearly: Math.round(amt * 365),
        merchant: txData.merchant,
      });
    }
  };

  const handleIngestNotification = (notifId: string) => {
    const item = incomingNotifications.find((n) => n.id === notifId);
    if (!item || item.ingested) return;

    // Trigger transaction log
    triggerAddTransaction({
      amount: item.amount,
      merchant: item.merchant,
      category: item.category,
      note: "Ingested via instant bank notification stream",
      recurrence: item.category === "Coffee" ? "daily" : "one-time",
      date: new Date().toISOString().split("T")[0],
    });

    // Mark as ingested
    setIncomingNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, ingested: true } : n))
    );
  };

  // Collapsible control section
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // Status mapping
  const statusLabels = {
    good: "MILD_CHILL 🟢",
    warning: "LEAKAGE_DETECTED 🟡",
    danger: "EMERGENCY_OVERSPEND 🔴",
  }[appStatus];

  const statusTheme = {
    good: {
      accentText: "text-teal-600",
      accentBg: "bg-teal-50/50",
      accentBorder: "border-teal-200/80",
      barColor: "bg-teal-500",
      glowBg: "shadow-[0_4px_20px_rgba(20,184,166,0.12)]",
    },
    warning: {
      accentText: "text-amber-600",
      accentBg: "bg-amber-50/50",
      accentBorder: "border-amber-250",
      barColor: "bg-amber-500",
      glowBg: "shadow-[0_4px_20px_rgba(245,158,11,0.12)]",
    },
    danger: {
      accentText: "text-rose-600",
      accentBg: "bg-rose-50/50",
      accentBorder: "border-rose-200",
      barColor: "bg-rose-500",
      glowBg: "shadow-[0_4px_20px_rgba(244,63,94,0.15)]",
    }
  }[appStatus];

  // Pick general text advice representing state
  const generalBullyAdvice = {
    good: "Active tracking reduces impulse checkouts by 30%. Simply use simulated notification buttons below to experience instant shaming of your weekly stats.",
    warning: "Weekly sensors feel heavy leaks in paper cups and checkout carts. I am watching you closely. Try using the Notification Feed.",
    danger: "Total weekly leaks are climbing, you big spender! Lock down your pocketbook immediately before I lock it for you.",
  }[appStatus];

  const handleLogSpend = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const parsedAmt = parseFloat(amount);
    if (isNaN(parsedAmt) || parsedAmt <= 0) {
      setFormError("Specify a spending amount greater than 0.");
      return;
    }

    if (!merchant.trim()) {
      setFormError("Enter a store or service description.");
      return;
    }

    triggerAddTransaction({
      amount: parsedAmt,
      merchant: merchant.trim(),
      category: selectedCategory,
      note: note.trim() || undefined,
      recurrence: selectedCategory === "Coffee" ? "daily" : "one-time",
      date: new Date().toISOString().split("T")[0],
    });

    // Clear form inputs
    setAmount("");
    setMerchant("");
    setNote("");
  };

  return (
    <div className="flex-1 flex flex-col p-4 space-y-4 font-sans text-slate-800 relative" id="unified-simplest-tab">
      
      {/* Sarcastic Header Area */}
      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2" id="simple-header">
        <div className="text-left">
          <h1 className="text-xl font-black text-slate-900 tracking-tight">
            Nico's Buster Bully 👊
          </h1>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase tracking-wider font-bold">
            BULLY_SHARPNESS: <span className="text-rose-500 font-extrabold">{userConfig.roastIntensity}</span>
          </p>
        </div>

        <span className={`text-[9px] font-mono px-2 py-1 rounded-full border bg-white font-bold tracking-wider shadow-sm uppercase ${statusTheme.accentBg} ${statusTheme.accentBorder} ${statusTheme.accentText}`}>
          ONLINE
        </span>
      </div>

      {/* Buster Character Banner */}
      <div 
        className={`relative bg-white border rounded-2xl p-4 flex gap-4 transition-colors duration-400 ${statusTheme.accentBorder}`}
        id="dashboard-avatar-box"
      >
        <div className="flex-shrink-0 bg-slate-50 p-1.5 rounded-full border border-slate-100 shadow-inner flex items-center justify-center">
          <BusterAvatar status={appStatus} size="sm" />
        </div>

        <div className="flex-1 space-y-1 text-left min-w-0">
          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block font-bold">
            BUSTER_SPEECH_CORE
          </span>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-250 text-xs font-medium text-slate-600 leading-relaxed italic">
            &ldquo;{generalBullyAdvice}&rdquo;
          </div>
        </div>
      </div>

      {/* Telemetry Dashboard Counter (Full Weekly Tracker!) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs text-left" id="telemetry-simplified-card">
        <span className="text-[10px] font-mono uppercase text-slate-400 font-extrabold tracking-wider block mb-2">BUSTER_WEEKLY_TELEMETRY</span>
        
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <span className="text-[8px] font-mono text-slate-400 font-bold block uppercase">WEEKLY SPEND</span>
            <span className="text-sm font-mono font-black text-rose-600 block mt-0.5">
              ${totalSpentThisWeek.toFixed(0)} <span className="text-[8px] text-zinc-400">/ ${weeklyBudget.toFixed(0)}</span>
            </span>
          </div>

          <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <span className="text-[8px] font-mono text-slate-400 font-bold block uppercase">WEEKLY LEAKS</span>
            <span className="text-sm font-mono font-black text-zinc-900 block mt-0.5">{totalLeakCountThisWeek} items</span>
          </div>

          <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-center">
            <span className="text-[8px] font-mono text-slate-400 font-bold block uppercase">LEFT FOR WK</span>
            <span className="text-sm font-mono font-black text-teal-600 block mt-0.5">
              ${Math.max(0, weeklyBudget - totalSpentThisWeek).toFixed(0)}
            </span>
          </div>
        </div>
      </div>

      {/* 📊 Simulated Weekly Spending Trends over Time */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-left relative" id="spending-over-time-card">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-black tracking-wider block">
            WEEKLY_SPENDING_TIME_SERIES
          </span>
          <span className="text-[8px] font-mono text-zinc-400 font-extrabold uppercase">
            SIMULATED SPENDING OVER TIME
          </span>
        </div>

        <p className="text-[10px] text-slate-500 mb-3.5 leading-normal">
          Click any week bar to view Buster's corresponding retrospective verdict and expenditure breakdown:
        </p>

        {/* Chart Stage */}
        <div className="relative h-32 flex items-end justify-between px-3 pt-6 pb-2 border-b border-rose-50 bg-slate-50/50 rounded-xl" id="svg-telemetry-stage">
          {/* Dashed Budget Line relative to Max */}
          {maxSpendVal > 0 && (
            <div 
              className="absolute left-0 right-0 border-t-2 border-dashed border-red-400/40 z-10 transition-all pointer-events-none"
              style={{ bottom: `${(weeklyBudget / maxSpendVal) * 100}%` }}
              title={`Weekly Budget Limit: $${weeklyBudget}`}
            >
              <span className="absolute -top-3.5 right-1.5 text-[8px] font-mono text-red-600 font-black bg-white px-1 border border-red-200 rounded scale-90">
                LIMIT (${weeklyBudget})
              </span>
            </div>
          )}

          {/* Bar loops */}
          {weeklyHistoryData.map((item, idx) => {
            const pct = maxSpendVal > 0 ? (item.amount / maxSpendVal) * 100 : 0;
            const overspent = item.amount > weeklyBudget;
            const headingRatio = item.amount >= weeklyBudget * 0.7;
            
            const barBgColor = overspent 
              ? "bg-rose-500 shadow-[0_2px_10px_rgba(244,63,94,0.3)] hover:bg-rose-600" 
              : headingRatio
                ? "bg-amber-500 shadow-[0_2px_10px_rgba(245,158,11,0.2)] hover:bg-amber-600"
                : "bg-teal-500 shadow-[0_2px_10px_rgba(20,184,166,0.2)] hover:bg-teal-600";
            
            const isSelected = selectedWeekIndex === idx;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedWeekIndex(idx)}
                className="flex flex-col items-center flex-1 h-full justify-end cursor-pointer group"
              >
                {/* Float amount value */}
                <span className={`text-[8px] font-mono font-black mb-1 transition-transform ${isSelected ? "scale-110 text-slate-900" : "text-slate-400 group-hover:text-slate-600"}`}>
                  ${item.amount.toFixed(0)}
                </span>

                {/* Actual vertical bar */}
                <div className="w-6 sm:w-8 bg-slate-100 rounded-t-md h-full flex items-end justify-center relative">
                  <div 
                    style={{ height: `${pct || 4}%` }} 
                    className={`w-full ${barBgColor} rounded-t-md transition-all duration-500 relative ${isSelected ? "ring-2 ring-zinc-900 ring-offset-1" : ""}`}
                  />
                </div>

                {/* Label Week name */}
                <span className={`text-[9px] font-mono font-black mt-1.5 ${isSelected ? "text-zinc-900 font-black border-b border-zinc-900" : "text-slate-400"}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Week details output */}
        <div className="mt-3 p-3 bg-zinc-50 border border-slate-200 rounded-xl flex gap-3 text-left">
          <div className="text-xl">
            {weeklyHistoryData[selectedWeekIndex].amount > weeklyBudget ? "💀" : weeklyHistoryData[selectedWeekIndex].amount >= weeklyBudget * 0.7 ? "⚠️" : "🕊️"}
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-mono text-slate-400 font-extrabold uppercase">
                {weeklyHistoryData[selectedWeekIndex].label} RETRO VERDICT ({weeklyHistoryData[selectedWeekIndex].desc})
              </span>
              <span className={`text-[8px] font-mono px-1 rounded uppercase font-black ${
                weeklyHistoryData[selectedWeekIndex].amount > weeklyBudget
                  ? "bg-rose-50 text-rose-600 border border-rose-100"
                  : "bg-teal-50 text-teal-600 border border-teal-100"
              }`}>
                {weeklyHistoryData[selectedWeekIndex].amount > weeklyBudget ? "Overlimit" : "Healthy"}
              </span>
            </div>
            
            <p className="text-[11px] font-bold text-slate-800">
              Total Spent: <span className="font-mono text-slate-900 font-black">${weeklyHistoryData[selectedWeekIndex].amount.toFixed(2)}</span> / ${weeklyBudget.toFixed(2)}
            </p>

            <p className="text-[10px] text-slate-600 leading-relaxed italic font-medium">
              &ldquo;{
                weeklyHistoryData[selectedWeekIndex].amount === 0 
                  ? "Buster speech module: Total safe behavior. Surprisingly, there are zero leaks on my radar."
                  : weeklyHistoryData[selectedWeekIndex].amount > weeklyBudget
                    ? `Listen buster, your weekly spending overrun by $${(weeklyHistoryData[selectedWeekIndex].amount - weeklyBudget).toFixed(2)} is complete jokes. Lock your wallet before I confiscate it.`
                    : "Outstanding choice list. Your weekly spending is actually beneath the threshold. Keep it up and maybe I won't mock you today."
              }&rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* COFFEE ESCAPE COMPOUND HABIT Modal Trigger */}
      {coffeeProjection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md anim-fade-in" id="coffee-projection-alert-popup">
          <div className="bg-white border-2 border-amber-500 rounded-3xl p-6 shadow-2xl max-w-sm w-full text-center space-y-4">
            <div className="w-16 h-16 bg-amber-50 border border-amber-200 text-amber-600 rounded-full flex items-center justify-center mx-auto text-3xl font-black">
              ☕
            </div>

            <div className="space-y-1.5 text-center">
              <h3 className="text-base font-black text-slate-900 tracking-tight uppercase">
                COFFEE TRAP DETECTED!
              </h3>
              <p className="text-[11px] font-sans font-semibold text-amber-600 uppercase tracking-widest">
                Buster Compound Habit Analytics
              </p>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-4 text-xs font-semibold leading-relaxed text-slate-700 space-y-3">
              <p className="italic font-medium leading-relaxed">
                &ldquo;You just logged a <span className="text-amber-700 font-bold">${coffeeProjection.amount.toFixed(2)}</span> drop at <span className="text-slate-950 font-bold">{coffeeProjection.merchant}</span>.&rdquo;
              </p>
              
              <div className="p-3 bg-rose-50/50 border border-rose-100 text-slate-700 rounded-xl space-y-2">
                <p className="font-semibold text-xs leading-relaxed text-center italic text-rose-800">
                  ⚠️ "If you keep that up, you'll spend <span className="font-mono font-black text-rose-600">${coffeeProjection.weekly.toFixed(2)}</span> by the end of the week, and <span className="font-mono font-black text-rose-600">${coffeeProjection.yearly.toFixed(2)}</span> by the end of the year!"
                </p>
              </div>

              <p className="text-[10px] text-slate-500 leading-normal text-center bg-amber-50/50 py-2 px-1.5 rounded-xl border border-amber-100 font-medium">
                🔥 If you keep up this coffee habit, you're literally handing <span className="text-red-600 font-extrabold">${coffeeProjection.yearly}</span> of cold cash to your barista this year instead of saving.
              </p>
            </div>

            <button
              onClick={() => setCoffeeProjection(null)}
              className="w-full py-2.5 px-4 bg-zinc-900 text-white text-xs uppercase tracking-wider font-sans font-black rounded-xl hover:bg-zinc-800 transition-all cursor-pointer shadow-md"
            >
              I will brew my own black coffee
            </button>
          </div>
        </div>
      )}

      {/* CORE BANK NOTIFICATIONS IMPOSTER INGEST FEED */}
      <div className="bg-amber-50/30 border-2 border-amber-200/70 rounded-3xl p-4 shadow-xs space-y-3" id="simulated-banking-notifications-block">
        <div className="flex items-center justify-between border-b border-amber-150 pb-2 text-left">
          <div className="flex items-center gap-1.5 text-xs text-amber-700 uppercase tracking-wider font-extrabold">
            <BellRing className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>Simulated Bank Notifications Feed</span>
          </div>
          <span className="text-[8px] font-mono font-black text-amber-500 bg-amber-50 px-1.5 py-0.5 rounded uppercase border border-amber-200/50">
            DEMO_INGEST_READY
          </span>
        </div>

        <p className="text-[10px] text-amber-800 leading-relaxed text-left font-medium">
          Ditch typing! Click any real-time simulated push notification below to instantly ingest transaction details without writing custom codes or syncing accounts:
        </p>

        {/* Notifs lists */}
        <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
          {incomingNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-3 bg-white border rounded-2xl flex items-center justify-between gap-3 text-left transition-all ${
                notif.ingested 
                  ? "border-slate-200 opacity-55 bg-slate-50" 
                  : "border-slate-250 hover:border-amber-400 hover:shadow-xs"
              }`}
              id={`notif-${notif.id}`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-wide">
                    {notif.bank}
                  </span>
                  <span className="text-[8px] font-mono text-zinc-400 font-bold block uppercase">
                    • {notif.time}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <p className="text-xs font-black text-slate-900 leading-tight">
                    {notif.merchant}
                  </p>
                  <span className="text-[9px] text-slate-400 font-medium">
                    ({notif.category})
                  </span>
                </div>
                
                <p className="text-[9px] tracking-wide font-mono font-bold text-slate-400">
                  {notif.details} • <span className="font-mono font-black text-rose-500">-${notif.amount.toFixed(2)}</span>
                </p>
              </div>

              <button
                disabled={notif.ingested}
                onClick={() => handleIngestNotification(notif.id)}
                className={`py-1.5 px-3 rounded-xl text-[10px] uppercase tracking-wider font-extrabold flex items-center gap-1 transition-all flex-shrink-0 cursor-pointer ${
                  notif.ingested
                    ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                    : "bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-250 shadow-xs"
                }`}
              >
                {notif.ingested ? (
                  <>
                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                    <span>Ingested</span>
                  </>
                ) : (
                  <>
                    <span>Ingest</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Manual Input Fallback */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden" id="manual-fallback-collapsible">
        <button
          onClick={() => setIsSetupOpen(!isSetupOpen)}
          type="button"
          className="w-full h-10 px-4 flex items-center justify-between text-xs font-sans font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 select-none cursor-pointer"
        >
          <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[9px] font-black">
            <Coins className="w-4 h-4 text-slate-400" />
            <span>Manual Transaction Log fallback</span>
          </span>
          {isSetupOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {isSetupOpen && (
          <div className="p-4 border-t border-slate-150 space-y-3">
            {formError && (
              <p className="text-[10px] text-rose-600 font-bold bg-rose-50 p-2 rounded-lg mb-2 text-left">
                ⚠️ {formError}
              </p>
            )}

            <form onSubmit={handleLogSpend} className="space-y-3 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold block">Amount ($)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold block">Merchant Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Starbucks, Taxi"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-widest font-bold block">Category</label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {CATEGORY_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => setSelectedCategory(preset.name)}
                      className={`py-1 px-2.5 rounded-lg text-xs font-sans font-semibold flex items-center gap-1 transition-all border cursor-pointer ${
                        selectedCategory === preset.name
                          ? "bg-zinc-900 border-zinc-900 text-white"
                          : "bg-slate-50 text-slate-500 border-slate-150 hover:bg-slate-100"
                      }`}
                    >
                      <span>{preset.emoji}</span>
                      <span className="text-[10px]">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Note (Why did you buy this?)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-600 placeholder-slate-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-zinc-900 text-white font-sans font-black text-xs uppercase tracking-wider rounded-xl transition-all hover:bg-zinc-800 flex items-center justify-center gap-1 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 fill-white" />
                <span>Submit Manually</span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Expenditures Registry Leak Stream */}
      <div className="space-y-3 pt-2" id="expenditure-stream-feed">
        <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 text-left">
          <span className="text-[10px] font-mono uppercase text-slate-400 font-extrabold tracking-wider">
            ROAST_ACCOUNTABILITY_FEED
          </span>
          <span className="text-[9px] font-mono font-bold text-slate-400">
            {totalLeakCount} total leaks logged
          </span>
        </div>

        {/* Stream lists */}
        <div className="space-y-3">
          {transactions.length > 0 ? (
            [...transactions]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map((tx) => {
                const presetObj = CATEGORY_PRESETS.find(p => p.name === tx.category) || { emoji: "💸" };
                const isBigSpendObj = tx.amount >= 100;

                return (
                  <div
                    key={tx.id}
                    className={`bg-white border rounded-2xl p-3.5 shadow-xs flex flex-col gap-3 text-left hover:shadow-sm transition-all ${
                      isBigSpendObj ? "border-red-300 ring-1 ring-red-50/50" : "border-slate-200"
                    }`}
                    id={`stream-leak-${tx.id}`}
                  >
                    {/* Header info */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-150 flex items-center justify-center text-sm shadow-inner">
                          {presetObj.emoji}
                        </span>
                        
                        <div>
                          <h4 className="text-xs font-black text-slate-900 leading-tight">{tx.merchant}</h4>
                          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                            {tx.category} • {tx.date}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-black text-rose-600 block">
                          -${tx.amount.toFixed(2)}
                        </span>
                        
                        <button
                          onClick={() => onDeleteTransaction(tx.id)}
                          className="p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                          title="Erase Leak record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* BIG SPEND ACCUSATION PANEL WARNING */}
                    {isBigSpendObj && (
                      <div className="bg-rose-50 border border-rose-220 text-rose-700 p-2.5 rounded-xl text-[10px] space-y-1">
                        <div className="flex items-center gap-1 font-mono font-black uppercase tracking-wide text-rose-700">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>MAJOR CAPITAL LEAK CHECKPOINT (&gt;=$100)</span>
                        </div>
                        <p className="leading-relaxed font-semibold">
                          ⚠️ BUSTER LAWS: This single charge consumed a massive segment of your allowance! High budget items require a mandatory 48-hour cool-off period or Buster will call you names.
                        </p>
                      </div>
                    )}

                    {/* Buster Critique details printed transparently */}
                    <div className="bg-slate-50 border border-slate-250 rounded-xl p-3 relative space-y-1.5" id={`critique-panel-${tx.id}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono text-zinc-400 uppercase font-bold flex items-center gap-1">
                          <Flame className="w-3 h-3 text-red-500" />
                          BUSTER_VERDICT
                        </span>
                        
                        <button
                          onClick={() => onRegenerateRoast(tx.id)}
                          className="text-[8px] font-mono px-1.5 py-0.5 rounded border border-slate-205 bg-white text-slate-500 flex items-center gap-1 hover:bg-slate-100 transition-colors uppercase cursor-pointer"
                          disabled={isRegenerating}
                        >
                          <RefreshCw className={`w-2 h-2 ${isRegenerating ? "animate-spin" : ""}`} />
                          <span>Re-Analyze</span>
                        </button>
                      </div>

                      {tx.note && (
                        <p className="text-[10px] text-slate-400 italic font-medium leading-relaxed">
                          Note of remorse: &ldquo;{tx.note}&rdquo;
                        </p>
                      )}

                      {tx.roast ? (
                        <div className="space-y-1.5">
                          <p className="text-xs text-slate-600 font-sans font-medium leading-relaxed text-left">
                            {tx.roast.comment}
                          </p>

                          <div className="flex gap-1.5 items-start text-[10px] text-orange-600 font-bold pt-1 border-t border-slate-200">
                            <Lightbulb className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                            <p className="leading-relaxed">Suggested penance: {tx.roast.suggestedAction}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 animate-pulse italic">
                          Buster is drafting commentary... Click re-analyze if server is sluggish.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
          ) : (
            <div className="py-12 border border-slate-200 border-dashed rounded-2xl bg-white/50 text-center text-slate-400 font-medium text-xs">
              🤖 No spending logged. Buster is cracking knuckles and resting, which is boring. Click "Ingest" on notifications above to start testing.
            </div>
          )}
        </div>
      </div>

      {/* Collapsible inline Quick Setup section at the bottom */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden" id="bottom-settings-card">
        <button
          onClick={() => setIsSetupOpen(!isSetupOpen)}
          className="w-full h-11 px-4 flex items-center justify-between text-xs font-sans font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 select-none cursor-pointer"
        >
          <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[10px] text-zinc-650 font-black">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            <span>Customize Monitor Parameters</span>
          </span>
          {isSetupOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {isSetupOpen && (
          <div className="p-4 space-y-4 border-t border-slate-150 text-left">
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-bold block">First Name</label>
              <input
                type="text"
                value={userConfig.displayName}
                onChange={(e) => {
                  if (e.target.value.trim()) {
                    onUpdateUserConfig({ ...userConfig, displayName: e.target.value });
                  }
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-zinc-800 focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-bold block">Weekly Budget ($)</label>
                <input
                  type="number"
                  value={weeklyBudget}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (!isNaN(parsed) && parsed > 0) {
                      onUpdateWeeklyBudget(parsed);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-zinc-900 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold block">Bully Style</label>
                <select
                  value={userConfig.roastIntensity}
                  onChange={(e) => onUpdateUserConfig({ ...userConfig, roastIntensity: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2 text-xs text-slate-705 font-bold focus:outline-none"
                >
                  <option value="mild">Mild 🤫</option>
                  <option value="spicy">Spicy 🔥</option>
                  <option value="savage">Savage  💀</option>
                </select>
              </div>
            </div>

            {/* Clear Database Reset button */}
            <div className="pt-2 border-t border-slate-150">
              <button
                type="button"
                onClick={() => {
                  if (confirm("Erase all logged expenditures, custom limits, and cache parameters permanently?")) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-650 border border-rose-200 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider transition-colors cursor-pointer text-center"
              >
                Reset Database Container
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
