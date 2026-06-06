/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RoastResponse {
  comment: string;
  severity: "low" | "medium" | "high";
  suggestedAction: string;
}

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  category: string;
  date: string;
  recurrence: "one-time" | "daily" | "weekly" | "monthly" | "unknown";
  note: string;
  createdAt: string;
  roast: RoastResponse | null;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  monthlyContributionTarget: number;
}

export interface CategoryBudget {
  category: string;
  weeklyLimit: number;
}

export interface UserConfig {
  displayName: string;
  email: string;
  roastIntensity: "mild" | "spicy" | "savage";
  currency: string;
}

export interface WeeklyReview {
  id: string;
  weekStart: string;
  weekEnd: string;
  totalSpend: number;
  topCategory: string;
  biggestLeak: string;
  reviewText: string;
  actionItems: string[];
  createdAt: string;
}

export const DEFAULT_BUDGETS: CategoryBudget[] = [
  { category: "Dining", weeklyLimit: 80 },
  { category: "Coffee", weeklyLimit: 25 },
  { category: "Entertainment", weeklyLimit: 40 },
  { category: "Shopping", weeklyLimit: 50 },
  { category: "Transport", weeklyLimit: 30 },
  { category: "Services", weeklyLimit: 20 },
  { category: "Others", weeklyLimit: 25 },
];

export const CATEGORY_COLORS: Record<string, string> = {
  Dining: "from-pink-500 to-rose-600",
  Coffee: "from-amber-600 to-orange-700",
  Entertainment: "from-purple-500 to-indigo-600",
  Shopping: "from-blue-500 to-cyan-600",
  Transport: "from-emerald-500 to-teal-600",
  Services: "from-violet-500 to-fuchsia-600",
  Others: "from-gray-500 to-slate-600",
};
