/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import AndroidFrame from "./components/AndroidFrame";
import Onboarding from "./components/Onboarding";
import Dashboard from "./components/Dashboard";
import { UserConfig, Goal, CategoryBudget, Transaction, DEFAULT_BUDGETS } from "./types";

// Pre-seeded mock transactions so the dashboard immediately showcases actionable leak data over 5 historical weeks
const PRE_SEEDED_TX: Transaction[] = [
  {
    id: "seed-1",
    amount: 18.50,
    merchant: "Deliveroo Pizza",
    category: "Dining",
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    recurrence: "one-time",
    note: "Too comfortable to cook",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "A $18 delivery fee for warm bread and high sodium. Pure laziness. Your kitchen is crying.",
      severity: "medium",
      suggestedAction: "Delete food apps and look at a cookbook for exactly 15 minutes."
    }
  },
  {
    id: "seed-2",
    amount: 6.80,
    merchant: "Blue Bottle Coffee",
    category: "Coffee",
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    recurrence: "daily",
    note: "Dripping single-origin",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "A pricey pour-over with custom oat milk. At this rate, your daily beans look like a second mortgage payment.",
      severity: "low",
      suggestedAction: "Stick to classic home French Press or stay thirsty."
    }
  },
  {
    id: "seed-3",
    amount: 85.00,
    merchant: "Zara Soho Shop",
    category: "Shopping",
    date: new Date(Date.now() - 9 * 24 * 65 * 60 * 1000).toISOString().split("T")[0], // Week 4
    recurrence: "one-time",
    note: "Fleece jacket look",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "A fast-fashion purchase to fill a closet already sagging with regret. Unnecessary material luxury.",
      severity: "medium",
      suggestedAction: "Wear your older sweaters before putting these tags on."
    }
  },
  {
    id: "seed-4",
    amount: 15.40,
    merchant: "Sweetgreen Salad",
    category: "Dining",
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 4
    recurrence: "one-time",
    note: "Health premium charging",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "Paying fifteen dollars for raw spinach and chopped cabbage is financial masochism. Make a salad at home.",
      severity: "low",
      suggestedAction: "Buy a whole head of iceberg lettuce and a bottle of dressing for $4."
    }
  },
  {
    id: "seed-5",
    amount: 49.99,
    merchant: "OnlyFans Premium",
    category: "Services",
    date: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 3
    recurrence: "monthly",
    note: "Simplicity subscription",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "Paying $50 a month for pictures on a browser. Custom simping tax. Buster's financial audit office is deeply disappointed.",
      severity: "high",
      suggestedAction: "Unsubscribe immediately or lock your device in a vault."
    }
  },
  {
    id: "seed-6",
    amount: 72.40,
    merchant: "Whole Foods Market",
    category: "Shopping",
    date: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 2
    recurrence: "one-time",
    note: "Organic snacks overload",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "Unforced premium grocery leak. Asparagus water and fancy chips won't save your spreadsheet lines.",
      severity: "medium",
      suggestedAction: "Compare labels at generic retailers and reflect on basic budget items."
    }
  },
  {
    id: "seed-7",
    amount: 120.00,
    merchant: "Gucci Outlet Belt",
    category: "Shopping",
    date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 1
    recurrence: "one-time",
    note: "Designer statement premium",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "Your bank balance cannot sustain luxury goods. You bought a belt to keep up pants that hold a wallet with empty air.",
      severity: "high",
      suggestedAction: "Return the belt or prepare for a severe headlock from Buster next time we meet."
    }
  }
];

const OVERSPENT_SEEDED_TX: Transaction[] = [
  {
    id: "overspent-1",
    amount: 1450.00,
    merchant: "Balenciaga Outlet Sneakers",
    category: "Shopping",
    date: new Date().toISOString().split("T")[0],
    recurrence: "one-time",
    note: "Homeless aesthetic look is in",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "A thousand dollars to look like you got run over by a concrete mixer. Absolute luxury-tax trap.",
      severity: "high",
      suggestedAction: "Return these immediately. Wear your bare feet before keeping these."
    }
  },
  {
    id: "overspent-2",
    amount: 75.00,
    merchant: "Starbucks Golden Elixir Coffee",
    category: "Coffee",
    date: new Date().toISOString().split("T")[0],
    recurrence: "daily",
    note: "Gold flakes boost",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "Seventy-five dollars for a single sweetened cup. You are bankrolling your barista's post-graduate degree.",
      severity: "high",
      suggestedAction: "Wash your face with cold tap water and reflect on your family line."
    }
  },
  {
    id: "overspent-3",
    amount: 380.00,
    merchant: "Wagyu Prime Ribeye Steak Room",
    category: "Dining",
    date: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 4
    recurrence: "one-time",
    note: "Ate in 3 minutes flat",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "You swallowed almost half of your entire monthly allowance in three short minutes. Absolute financial butchery.",
      severity: "high",
      suggestedAction: "Go on a fast for the next 7 days or live off white rice and humble dreams."
    }
  },
  {
    id: "overspent-4",
    amount: 220.00,
    merchant: "Beauty Parlor & Spa",
    category: "Services",
    date: new Date(Date.now() - 22 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 2
    recurrence: "one-time",
    note: "Facial steam and shine",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "You paid high rates to get your forehead buffed while your cash flow represents a critical sinkhole. Nonsense.",
      severity: "high",
      suggestedAction: "Settle for regular splash bar soap and cold tap water."
    }
  },
  {
    id: "overspent-5",
    amount: 480.00,
    merchant: "Louis Vuitton Cardholder",
    category: "Shopping",
    date: new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Week 1
    recurrence: "one-time",
    note: "Monogram leather",
    createdAt: new Date().toISOString(),
    roast: {
      comment: "A leather cardholder priced at $480. You bought a luxury envelope to contain your zero credit lines.",
      severity: "high",
      suggestedAction: "Wrap your credit cards in a simple plain rubber band or grocery bag strip."
    }
  }
];

export default function App() {
  const [isMockEnabled, setIsMockEnabled] = useState(true);

  // Current Active Demo Preset Indicator
  const [currentActiveLabel, setCurrentActiveLabel] = useState<"onboarding" | "safe_demo" | "overspent_demo" | "custom">(() => {
    const savedLabel = localStorage.getItem("buster_demo_label");
    if (savedLabel) return savedLabel as any;
    const hasConfig = localStorage.getItem("buster_user_config");
    return hasConfig ? "custom" : "onboarding";
  });

  // Core User Config
  const [userConfig, setUserConfig] = useState<UserConfig | null>(() => {
    const saved = localStorage.getItem("buster_user_config");
    return saved ? JSON.parse(saved) : null;
  });

  // Overall Weekly Limit Budget
  const [weeklyBudget, setWeeklyBudget] = useState<number>(() => {
    const saved = localStorage.getItem("buster_weekly_budget");
    return saved ? parseFloat(saved) : 150;
  });

  // Goal & budgets states populated silently to maintain types
  const [goal, setGoal] = useState<Goal | null>(() => {
    const saved = localStorage.getItem("buster_goal");
    return saved ? JSON.parse(saved) : null;
  });

  const [budgets, setBudgets] = useState<CategoryBudget[]>(() => {
    const saved = localStorage.getItem("buster_budgets");
    return saved ? JSON.parse(saved) : DEFAULT_BUDGETS;
  });

  // Expenditures list
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem("buster_transactions");
    if (saved) return JSON.parse(saved);
    return PRE_SEEDED_TX;
  });

  // Loaders
  const [isRegeneratingRoast, setIsRegeneratingRoast] = useState(false);

  // Sync to local storage
  useEffect(() => {
    if (userConfig) {
      localStorage.setItem("buster_user_config", JSON.stringify(userConfig));
    } else {
      localStorage.removeItem("buster_user_config");
    }
  }, [userConfig]);

  useEffect(() => {
    localStorage.setItem("buster_weekly_budget", weeklyBudget.toString());
  }, [weeklyBudget]);

  useEffect(() => {
    if (goal) {
      localStorage.setItem("buster_goal", JSON.stringify(goal));
    } else {
      localStorage.removeItem("buster_goal");
    }
  }, [goal]);

  useEffect(() => {
    localStorage.setItem("buster_budgets", JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem("buster_transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Handle simplified onboarding complete
  const handleOnboardingComplete = (config: UserConfig, targetGoal: Goal, targetBudgets: CategoryBudget[]) => {
    setUserConfig(config);
    setGoal(targetGoal);
    setBudgets(targetBudgets);
    const limitSum = targetBudgets.reduce((sum, b) => sum + b.weeklyLimit, 0);
    setWeeklyBudget(limitSum);
    setCurrentActiveLabel("custom");
    localStorage.setItem("buster_demo_label", "custom");
  };

  // Demo Mode Switch Trigger (easy onboarding reset or standard presets)
  const handleSetDemoState = (mode: "onboarding" | "safe_demo" | "overspent_demo") => {
    setCurrentActiveLabel(mode);
    localStorage.setItem("buster_demo_label", mode);

    if (mode === "onboarding") {
      setUserConfig(null);
      setGoal(null);
      setTransactions([]);
      setWeeklyBudget(150);
      localStorage.removeItem("buster_user_config");
      localStorage.removeItem("buster_goal");
      localStorage.removeItem("buster_transactions");
    } else if (mode === "safe_demo") {
      const configObj: UserConfig = {
        displayName: "Nico",
        email: "nico@example.com",
        roastIntensity: "spicy",
        currency: "$",
      };
      
      const goalObj: Goal = {
        id: "main-goal",
        name: "Financial Freedom",
        targetAmount: 2000,
        currentAmount: 0,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        monthlyContributionTarget: 240,
      };

      setUserConfig(configObj);
      setGoal(goalObj);
      setTransactions(PRE_SEEDED_TX);
      setWeeklyBudget(160);

      localStorage.setItem("buster_user_config", JSON.stringify(configObj));
      localStorage.setItem("buster_goal", JSON.stringify(goalObj));
      localStorage.setItem("buster_transactions", JSON.stringify(PRE_SEEDED_TX));
    } else if (mode === "overspent_demo") {
      const configObj: UserConfig = {
        displayName: "Nico",
        email: "nico@example.com",
        roastIntensity: "savage",
        currency: "$",
      };
      
      const goalObj: Goal = {
        id: "main-goal",
        name: "Financial Freedom",
        targetAmount: 2000,
        currentAmount: 0,
        targetDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        monthlyContributionTarget: 240,
      };

      setUserConfig(configObj);
      setGoal(goalObj);
      setTransactions(OVERSPENT_SEEDED_TX);
      setWeeklyBudget(100);

      localStorage.setItem("buster_user_config", JSON.stringify(configObj));
      localStorage.setItem("buster_goal", JSON.stringify(goalObj));
      localStorage.setItem("buster_transactions", JSON.stringify(OVERSPENT_SEEDED_TX));
    }
  };

  // Add real transaction (requests API roast or uses offline fallback)
  const handleAddTransaction = async (newTx: Omit<Transaction, "id" | "createdAt" | "roast">) => {
    const id = "tx-" + Date.now();
    const createdAt = new Date().toISOString();

    const tempTx: Transaction = {
      ...newTx,
      id,
      createdAt,
      roast: null,
    };

    setTransactions((prev) => [tempTx, ...prev]);

    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: newTx.amount,
          merchant: newTx.merchant,
          category: newTx.category,
          note: newTx.note,
          recurrence: "one-time",
          roastIntensity: userConfig?.roastIntensity || "spicy",
          goalName: "Financial Survival",
          weeklyGoalContribution: Math.round(weeklyBudget * 0.3),
        }),
      });

      const data = await response.json();
      if (data.success && data.comment) {
        setTransactions((prev) =>
          prev.map((tx) =>
            tx.id === id
              ? {
                  ...tx,
                  roast: {
                    comment: data.comment,
                    severity: data.severity || "medium",
                    suggestedAction: data.suggestedAction || "Sit on the naughty cash cushion.",
                  },
                }
              : tx
          )
        );
      } else {
        throw new Error("API call error; running offline roaster");
      }
    } catch (err) {
      console.warn("Relying on offline fallback coach voice.");
      const offlines = {
        Coffee: [
          `You spent $${newTx.amount.toFixed(2)} on flavored water. Pure laziness. Your home coffee pot is collecting dust.`,
          `Flicked away $${newTx.amount.toFixed(2)} for instant caffeine. Do that every day and watch $150 evaporate monthly.`,
        ],
        Dining: [
          `Fast food is a persistent money leak. Go open the fridge and make a simple sandwich.`,
          `A restaurant bill of $${newTx.amount.toFixed(2)}? Enjoy the 15 minutes of glory and depleted savings limits.`,
        ],
        Shopping: [
          `Luxury statement purchase of $${newTx.amount.toFixed(2)} does not track with real survival logic.`,
          `Impulse shopping detected. Keep your credit cards locked in a block of absolute ice.`,
        ],
        Others: [
          `Unforced leak of $${newTx.amount.toFixed(2)} processed. Take a long walk and count to hundred.`,
          `Discretionary spending leak detected. Let's practice some budget restraint.`,
        ],
      }[newTx.category] || [
        `You spent $${newTx.amount.toFixed(2)} on discretionary elements. Remediation advised.`,
        `Analyzing total loss: $${newTx.amount.toFixed(2)}. Adjust spending parameters immediately.`
      ];

      const chosen = offlines[Math.floor(Math.random() * offlines.length)];
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                roast: {
                  comment: chosen,
                  severity: newTx.amount > 80 ? "high" : newTx.amount > 30 ? "medium" : "low",
                  suggestedAction: "Close all shopping apps and brew some regular tap water.",
                },
              }
            : tx
        )
      );
    }
  };

  // Regeneration of single transaction roast
  const handleRegenerateRoast = async (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    setIsRegeneratingRoast(true);
    try {
      const response = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: tx.amount,
          merchant: tx.merchant,
          category: tx.category,
          note: tx.note,
          recurrence: "one-time",
          roastIntensity: userConfig?.roastIntensity || "savage",
          goalName: "Financial Freedom",
          weeklyGoalContribution: Math.round(weeklyBudget * 0.3),
        }),
      });

      const data = await response.json();
      if (data.success && data.comment) {
        setTransactions((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  roast: {
                    comment: data.comment,
                    severity: data.severity || "medium",
                    suggestedAction: data.suggestedAction || "Meditate on your zero credit card balance.",
                  },
                }
              : t
          )
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegeneratingRoast(false);
    }
  };

  // Delete a transaction leak
  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  // Calculate overall live spending rating status for the current week (past 7 days including today)
  const calculateCurrentWeekTotal = () => {
    const now = Date.now();
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const cwTransactions = transactions.filter((tx) => {
      const txTime = new Date(tx.date).getTime();
      return txTime >= oneWeekAgo;
    });
    return cwTransactions.reduce((acc, tx) => acc + tx.amount, 0);
  };

  const totalSpentThisWeek = calculateCurrentWeekTotal();

  let appStatusObj: "good" | "warning" | "danger" = "good";
  if (totalSpentThisWeek > weeklyBudget) {
    appStatusObj = "danger";
  } else if (totalSpentThisWeek > weeklyBudget * 0.7) {
    appStatusObj = "warning";
  }

  // Sync state style variables
  const accentThemeColor = {
    good: "#0d9488",
    warning: "#d97706",
    danger: "#e11d48",
  }[appStatusObj];

  useEffect(() => {
    document.documentElement.style.setProperty("--accent-color", accentThemeColor);
  }, [appStatusObj]);

  return (
    <AndroidFrame 
      isMockEnabled={isMockEnabled} 
      onToggleMock={() => setIsMockEnabled(!isMockEnabled)} 
      appStatus={appStatusObj}
      currentActiveLabel={currentActiveLabel}
      onSetDemoState={handleSetDemoState}
    >
      {!userConfig ? (
        <Onboarding onComplete={handleOnboardingComplete} />
      ) : (
        <Dashboard
          userConfig={userConfig}
          onUpdateUserConfig={setUserConfig}
          transactions={transactions}
          onAddTransaction={handleAddTransaction}
          onDeleteTransaction={handleDeleteTransaction}
          onRegenerateRoast={handleRegenerateRoast}
          isRegenerating={isRegeneratingRoast}
          appStatus={appStatusObj}
          weeklyBudget={weeklyBudget}
          onUpdateWeeklyBudget={setWeeklyBudget}
        />
      )}
    </AndroidFrame>
  );
}
