/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ArrowRight, ShieldAlert, BadgeInfo } from "lucide-react";
import { UserConfig, Goal, CategoryBudget } from "../types";
import BusterAvatar from "./BusterAvatar";

interface OnboardingProps {
  onComplete: (config: UserConfig, goal: Goal, budgets: CategoryBudget[]) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [displayName, setDisplayName] = useState("");
  const [roastIntensity, setRoastIntensity] = useState<"mild" | "spicy" | "savage">("spicy");
  const [totalWeeklyLimit, setTotalWeeklyLimit] = useState("150");
  const [formError, setFormError] = useState("");

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!displayName.trim()) {
      setFormError("Buster needs your name to track your leaks. No hiding, buster!");
      return;
    }

    const limit = parseFloat(totalWeeklyLimit);
    if (isNaN(limit) || limit <= 0) {
      setFormError("Specify a spending limit greater than $0.");
      return;
    }

    // Distribute total weekly budget limit silently into categories underneath
    const propRatios: Record<string, number> = {
      Dining: 0.35,
      Coffee: 0.10,
      Entertainment: 0.20,
      Shopping: 0.15,
      Transport: 0.10,
      Services: 0.05,
      Others: 0.05
    };

    const customBudgets: CategoryBudget[] = Object.entries(propRatios).map(([cat, ratio]) => ({
      category: cat,
      weeklyLimit: Math.round(limit * ratio)
    }));

    // Complete setup with silent default goal tracking to avoid type conflicts
    onComplete(
      {
        displayName: displayName.trim(),
        email: "buster_user@domain.com",
        roastIntensity,
        currency: "$",
      },
      {
        id: "main-goal",
        name: "Financial Freedom",
        targetAmount: Math.round(limit * 2.5), // Double default target
        currentAmount: 0,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        monthlyContributionTarget: Math.round(limit * 0.3),
      },
      customBudgets
    );
  };

  return (
    <div className="flex-1 w-full flex flex-col justify-between p-6 bg-slate-50 text-slate-800 font-sans" id="onboarding-flow">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase font-black">BUSTER MONITOR SYSTEM</span>
        <span className="text-[9px] font-mono font-bold text-red-650 bg-red-50 px-2 py-0.5 rounded-full border border-red-105">BULLY_SETUP</span>
      </div>

      {/* Floating Buster Coach Box */}
      <div className="flex flex-col items-center text-center my-2">
        <div className="p-1 rounded-full bg-white shadow-md border border-slate-100">
          <BusterAvatar status="good" size="md" />
        </div>
        
        <div className="mt-4 bg-white border border-slate-200/60 shadow-sm rounded-2xl p-4 max-w-sm w-full relative">
          <p className="text-xs text-slate-550 leading-relaxed font-sans font-medium">
            &ldquo;Alright buster, listen up. I am <b>Buster</b>, your personal weekly spending bully. Let's see some cash flow. Give me your name and your weekly maximum allowance.&rdquo;
          </p>
        </div>
      </div>

      {/* 3-Field Onboarding Setup Form */}
      <form onSubmit={handleStart} className="flex-1 max-w-sm mx-auto w-full my-6 space-y-4" id="simplified-onboarding-form">
        
        {formError && (
          <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex gap-2 text-rose-700 text-xs items-center font-medium">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
          {/* Field: Name */}
          <div className="space-y-1">
            <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">What is your first name?</label>
            <input
              required
              type="text"
              placeholder="e.g. Nico"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-805 placeholder-slate-400 focus:outline-none focus:border-red-500 focus:bg-white"
              id="onboard-name-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Field: Budget limit */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Weekly Budget ($)</label>
              <input
                required
                type="number"
                value={totalWeeklyLimit}
                onChange={(e) => setTotalWeeklyLimit(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono font-bold text-slate-805 focus:outline-none focus:border-red-500 focus:bg-white"
                id="onboard-limit-input"
              />
            </div>

            {/* Field: Instincts style selection */}
            <div className="space-y-1">
              <label className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Bully Style</label>
              <select
                value={roastIntensity}
                onChange={(e) => setRoastIntensity(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-2 text-xs text-slate-705 font-bold focus:outline-none focus:border-red-500 focus:bg-white"
              >
                <option value="mild">Mild 🤫</option>
                <option value="spicy">Spicy 🔥</option>
                <option value="savage">Savage 💀</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-3 bg-red-50/40 border border-red-100/50 rounded-xl text-[10px] text-zinc-600 font-medium">
          <BadgeInfo className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Specify a realistic weekly spending limit. Buster audits every single transaction you log and calls you out if you waste your budget.
          </p>
        </div>

        {/* Action button */}
        <button
          type="submit"
          className="w-full py-3 px-4 bg-zinc-950 text-white font-black rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:bg-zinc-800 active:scale-[0.99] transition-all shadow-md"
          id="onboard-start-btn"
        >
          <span>Setup Weekly Spending Bully</span>
          <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
        </button>
      </form>
    </div>
  );
}
