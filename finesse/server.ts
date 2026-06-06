/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Fallback Deterministic Roasts for Offline/No API key environments
function getFallbackRoast(params: {
  merchant: string;
  amount: number;
  category: string;
  recurrence: string;
  goalName: string;
  roastIntensity: string;
  projectedAnnualCost: number;
  goalDelayDays: number;
}) {
  const { merchant, amount, category, recurrence, goalName, roastIntensity, projectedAnnualCost, goalDelayDays } = params;

  let comment = "";
  let severity: "low" | "medium" | "high" = "medium";
  let suggestedAction = "";

  const formattedAnnual = projectedAnnualCost.toLocaleString("en-US", { maximumFractionDigits: 0 });

  if (category.toLowerCase() === "coffee" || merchant.toLowerCase().includes("starbucks") || merchant.toLowerCase().includes("cafe") || merchant.toLowerCase().includes("dunkin")) {
    severity = amount > 15 ? "medium" : "low";
    if (roastIntensity === "savage") {
      comment = `Ah, yes, ${merchant}. Because why brew bean water at home for $0.20 when you can spend $${amount} to fund a barista's screenwriting degree? That recurrence is threatening to set back your "${goalName}" goal by ${goalDelayDays} days! At this rate, that's $${formattedAnnual}/year. Your retirement account is literally screaming.`;
      suggestedAction = "Eat raw coffee grounds and drink hot tap water today to restore financial balance.";
    } else if (roastIntensity === "spicy") {
      comment = `Spending $${amount} at ${merchant} is a bold choice for someone with a remaining "${goalName}" target. If this becomes a habit, that's a projected $${formattedAnnual} a year gone in paper cups. There are cheaper ways to get caffeine, like sleeping.`;
      suggestedAction = "Invest in an entry-level French press and hide your credit card in a glass block of ice.";
    } else {
      comment = `A custom $${amount} drink from ${merchant}! Sounds delicious, but that daily or regular coffee habit accumulates to $${formattedAnnual} annually, delaying "${goalName}" by ${goalDelayDays} days.`;
      suggestedAction = "Try brewing a nice batch at home tomorrow and transfer the $5 saved straight to your goal!";
    }
  } else if (category.toLowerCase() === "dining" || category.toLowerCase() === "food" || merchant.toLowerCase().includes("mcdonald") || merchant.toLowerCase().includes("uber") || merchant.toLowerCase().includes("door") || merchant.toLowerCase().includes("grub")) {
    severity = amount > 40 ? "high" : "medium";
    if (roastIntensity === "savage") {
      comment = `Spending $${amount} at ${merchant} on prepared food is exactly why your financial house is constructed from soggy cardboard. You spent $${amount} for a meal that will last 10 minutes, dragging your precious "${goalName}" project backwards by ${goalDelayDays} days. That's a projected $${formattedAnnual}/year leak! Make a sandwich!`;
      suggestedAction = "Walk into your kitchen, stare at the pantry full of canned beans, and apologize to your future self.";
    } else if (roastIntensity === "spicy") {
      comment = `Your transaction of $${amount} at ${merchant} is doing active hostility to your goal "${goalName}". Think about it: projected out, this represents $${formattedAnnual} annually. Do you really need standard delivery fees eating your savings?`;
      suggestedAction = "Uninstall delivery apps right now and memorize a simple 3-ingredient pasta recipe.";
    } else {
      comment = `A restaurant visit or food order at ${merchant} for $${amount}. It's great to treat yourself, but recurring food leaks add up to $${formattedAnnual} per year and push "${goalName}" back by ${goalDelayDays} days.`;
      suggestedAction = "Prep a simple batch lunch for tomorrow to offsets this indulgence.";
    }
  } else if (category.toLowerCase() === "entertainment" || category.toLowerCase() === "shopping" || merchant.toLowerCase().includes("steam") || merchant.toLowerCase().includes("apple") || merchant.toLowerCase().includes("amazon")) {
    severity = amount > 60 ? "high" : "medium";
    if (roastIntensity === "savage") {
      comment = `Oh, a $${amount} package of pure instant-gratificaton utility from ${merchant}! I'm sure that dopamine hit will keep you warm when you have to explain why you didn't reach your "${goalName}" target. That's $${formattedAnnual}/year. This purchase delayed your goal progress by ${goalDelayDays} full days. Absolute self-sabotage.`;
      suggestedAction = "Write a 500-word essay about why patience is a virtue, and lock your screen time until monday.";
    } else if (roastIntensity === "spicy") {
      comment = `An expense of $${amount} at ${merchant} under the category of ${category}. It's neat, but it pushes your beautiful goal "${goalName}" back by ${goalDelayDays} days. Projections show you leak $${formattedAnnual} annually on this. Protect your checkbook!`;
      suggestedAction = "Enforce a 48-hour cooling-off list on Amazon or Steam before clicking 'Add to Cart'.";
    } else {
      comment = `$${amount} for ${category} at ${merchant}. Fun is important, but make sure it doesn't distract you from "${goalName}". If you keep this up, that's $${formattedAnnual}/year you could have saved instead.`;
      suggestedAction = "Rent a book or movie from the public library for free instead of paid digital rentals.";
    }
  } else {
    // Default fallback
    severity = amount > 100 ? "high" : (amount > 30 ? "medium" : "low");
    if (roastIntensity === "savage") {
      comment = `You managed to throw $${amount} of hard-earned cash at ${merchant} on "${category}". That choice pushes your "${goalName}" goal back by ${goalDelayDays} days and totals to $${formattedAnnual}/year! Spectre detects a critical error in your decision matrix. Do better.`;
      suggestedAction = "Close the browser, drink a silent glass of water, and reflect on your bank account balance.";
    } else if (roastIntensity === "spicy") {
      comment = `A spending of $${amount} on ${category} at ${merchant}. This delays your master goal "${goalName}" by ${goalDelayDays} days, with a projected yearly drag of $${formattedAnnual}. Let's try to curb this discretionary leakage!`;
      suggestedAction = "Transfer an equal amount of $${amount} directly to your savings goal as a transaction penance fee.";
    } else {
      comment = `You spent $${amount} at ${merchant} on ${category}. Keep an eye on this! Over time, simple costs like this total up to $${formattedAnnual} annually and affect your "${goalName}" goal timeline.`;
      suggestedAction = "Track this category closely this week to ensure you stay under budget limit.";
    }
  }

  return { comment, severity, suggestedAction };
}

// Initializing server
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Healthcheck
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Route: Generate Transaction Roast Commentary
  app.post("/api/roast", async (req, res) => {
    try {
      const {
        goalName = "Savings Goal",
        targetAmount = 1000,
        currentAmount = 100,
        targetDate = "2026-12-31",
        monthlyContributionTarget = 200,
        roastIntensity = "spicy",
        amount = 10,
        merchant = "Unknown Merchant",
        category = "Discretionary",
        date = new Date().toISOString().split("T")[0],
        recurrence = "one-time",
        projectedAnnualCost = 0,
        goalDelayDays = 0,
      } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;

      // If key is empty or is the placeholder, use the deterministic fallback immediately
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.includes("MY_")) {
        console.log("No valid GEMINI_API_KEY found or placeholder used: Falling back to local offline Spectre roasts.");
        const localRoast = getFallbackRoast({
          merchant,
          amount,
          category,
          recurrence,
          goalName,
          roastIntensity,
          projectedAnnualCost,
          goalDelayDays,
        });
        return res.json({ success: true, aiGenerated: false, ...localRoast });
      }

      // Initialize GoogleGenAI client (following correct SDK guidelines)
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemPrompt = `You are Buster, the personal spending bully coach in the Buster app.
Your style is funny, witty, blunt, and highly sarcastic (a "tough-love financial bully").
Your goal is to make users fully realize the long-term cost of their spending decisions by roasting their weekly purchases, but you must keep it constructive.
RULES:
1. NEVER attack a person's identity, poverty, disability, race, religion, gender, body, or protected traits.
2. DO NOT shaming authentic medical bills, student loans, or basic standard survival items. 
3. Mention the transaction amount, merchant, and projected weekly or annual impact when relevant.
4. Tie the roast explicitly to their savings goal (${goalName}).
5. Always keep comments under 85 words.
6. Provide a humorous, practical, highly specific action task the user should do to "make up" for this spend.
7. Return a JSON object with schema:
{
  "comment": "your sarcastic, blunt text roast here",
  "severity": "low | medium | high",
  "suggestedAction": "funny, actionable alternative, e.g. Pack a custom peanut butter sandwich instead of Ordering"
}

Tone Calibration based on user roastIntensity:
- "mild": friendly, playful nudges, humorous sarcasm.
- "spicy": direct, highly sarcastic, bold and sharp roasts.
- "savage": ruthless, extremely witty, zero-mercy roasts, while remaining non-discriminatory and safe.`;

      const userContent = `Transaction details for roasting:
- Merchant: ${merchant}
- Amount: $${amount}
- Category: ${category}
- Recurrence: ${recurrence}
- User's Savings Goal: "${goalName}"
- Target Goal Amount: $${targetAmount}
- Current Saved: $${currentAmount}
- Target Date: ${targetDate}
- Planned Monthly Contribution of Saving: $${monthlyContributionTarget}
- Projected Annual Cost of this transaction: $${projectedAnnualCost.toFixed(2)}
- Calculated Goal Delay caused by this transaction amount: ${goalDelayDays} days

Generate the comment according to your character's rules for "${roastIntensity}" intensity. Ensure it is valid JSON with comment, severity, suggestedAction keys.`;

      // Use gemini-3.5-flash for basic text/json task
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userContent,
        config: {
          systemInstruction: systemPrompt,
          temperature: 1.0,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              comment: {
                type: Type.STRING,
                description: "Sarcastic commentary about the transaction that relates back to the goal.",
              },
              severity: {
                type: Type.STRING,
                enum: ["low", "medium", "high"],
                description: "The level of spending hazard (low, medium, high).",
              },
              suggestedAction: {
                type: Type.STRING,
                description: "Funny and practical alternative task or lesson.",
              },
            },
            required: ["comment", "severity", "suggestedAction"],
          },
        },
      });

      const text = response.text?.trim() || "{}";
      const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const roastData = JSON.parse(cleanedText);

      return res.json({
        success: true,
        aiGenerated: true,
        comment: roastData.comment || "Looks like you spent money. Spectre is speechless. Just save it next time, okay?",
        severity: roastData.severity || "medium",
        suggestedAction: roastData.suggestedAction || "Go sit on the naughty banking step and count to 100.",
      });

    } catch (error: any) {
      console.error("Gemini API call failed:", error);
      // Fallback on failure
      const localRoast = getFallbackRoast({
        merchant: req.body.merchant || "Unknown",
        amount: req.body.amount || 0,
        category: req.body.category || "Other",
        recurrence: req.body.recurrence || "one-time",
        goalName: req.body.goalName || "Savings Goal",
        roastIntensity: req.body.roastIntensity || "spicy",
        projectedAnnualCost: req.body.projectedAnnualCost || 0,
        goalDelayDays: req.body.goalDelayDays || 0,
      });
      return res.json({
        success: false,
        error: error.message,
        aiGenerated: false,
        ...localRoast,
      });
    }
  });

  // API Route: Weekly Review Roast
  app.post("/api/weekly-review", async (req, res) => {
    try {
      const {
        goalName = "Savings Goal",
        targetAmount = 1000,
        currentAmount = 100,
        roastIntensity = "spicy",
        totalSpend = 0,
        topCategory = "Discretionary",
        biggestLeak = "Coffee",
        activitySummary = "",
      } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.includes("MY_")) {
        // Deterministic Fallback for Weekly Review
        let reviewText = "";
        let actionItems: string[] = [];

        if (roastIntensity === "savage") {
          reviewText = `Spectre has audited your spending of $${totalSpend.toFixed(2)} this past week, and frankly, our circuits are overheating. Your primary money leaking funnel is "${biggestLeak}" (especially high spending in "${topCategory}"). Your goal "${goalName}" looks on life-support. Stop pretending you have infinite income and lock down your funds before you end up eating plain grain broth next month.`;
          actionItems = [
            `Ban all purchases in "${topCategory}" for the next 7 days straight. No exceptions.`,
            `Delete your saved food delivery cards from Google Pay/Apple Pay immediately, you lazy gourmet.`,
            `Do a 'Zero-Spend Challenge' this coming Thursday. Move $20 to your savings goal to celebrate.`,
          ];
        } else if (roastIntensity === "spicy") {
          reviewText = `You spent a total of $${totalSpend.toFixed(2)}. Your bank account is surviving, but only on automated prayers. The heavy leakage is coming from "${biggestLeak}" under "${topCategory}". If you want to reach your "${goalName}" target of $${targetAmount}, you'll need to develop actual restraint rather than wishful thinking.`;
          actionItems = [
            `Cap your spending on "${topCategory}" to half of what you spent this week.`,
            `Cook an extra home batch meal this weekend to block delivery calls.`,
            `Move $${(totalSpend * 0.1).toFixed(2)} from your wallet to a locked savings compartment list.`,
          ];
        } else {
          reviewText = `A weekly total spend of $${totalSpend.toFixed(2)}. Your greatest outtake is coming from "${topCategory}" with your biggest leak centered on "${biggestLeak}". To successfully lock down your "${goalName}" savings target, let's look for simple adjustments to keep you on a healthy track!`;
          actionItems = [
            `Minimize cafe or extra convenience buys in "${topCategory}" next week.`,
            `Set an automated category budget alert in your settings dashboard.`,
            `Deposit $10 to your goal wallet directly right now as a savings multiplier.`,
          ];
        }

        return res.json({ success: true, aiGenerated: false, reviewText, actionItems });
      }

      // Live Gemini Client
      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const systemPrompt = `You are Buster, the sarcastic personal spending bully coach in the Buster app.
Your task is to write a weekly review summary of the user's spending habits.
Analyze their stats: total weekly spend, top category of leak, biggest merchant leak, and how it's affecting their savings goal (${goalName}).
Tone must match the roastLevel: "mild" (playful), "spicy" (sarcastic and biting), or "savage" (aggressive and ruthless, yet safe/ethical).
Return a JSON object conforming exactly to this structure:
{
  "reviewText": "A paragraph of your best sarcastic weekly audit roast (under 120 words). Be brutal but constructive.",
  "actionItems": [
    "Funny, highly practical weekly action task 1",
    "Funny, highly practical weekly action task 2",
    "Funny, highly practical weekly action task 3"
  ]
}`;

      const userContent = `Weekly Spend Stats:
- Total Spend this week: $${totalSpend.toFixed(2)}
- User Goal Name: "${goalName}"
- Goal Target: $${targetAmount} (Currently Saved: $${currentAmount})
- Top spent category: ${topCategory}
- Biggest single money leak merchant or pattern: ${biggestLeak}
- Brief transaction log of the week: ${activitySummary}
- Desired roast intensity: ${roastIntensity}

Generate the weekly review in correct JSON only. Keep reviewText text under 120 words. No markdown boxes outside of JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userContent,
        config: {
          systemInstruction: systemPrompt,
          temperature: 1.0,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reviewText: {
                type: Type.STRING,
                description: "Sarcastic weekly evaluation text.",
              },
              actionItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of exactly 3 hilarious and practical instructions for the coming week.",
              },
            },
            required: ["reviewText", "actionItems"],
          },
        },
      });

      const text = response.text?.trim() || "{}";
      const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const reviewData = JSON.parse(cleanedText);

      return res.json({
        success: true,
        aiGenerated: true,
        reviewText: reviewData.reviewText || "You spent some dollars, and Spectre let you slide. This week, we expect actual discipline.",
        actionItems: reviewData.actionItems || ["Drink water.", "Stop buying coffee.", "Think about your goals."],
      });

    } catch (error: any) {
      console.error("Weekly review generation failed:", error);
      return res.status(500).json({
        success: false,
        error: error.message,
        reviewText: `Failed to fetch live Spectre comments. But a manual audit shows you spent $${req.body.totalSpend || 0} this week. Pay special attention to your leaks in "${req.body.topCategory || "discretionary"}".`,
        actionItems: [
          "Check your API key in settings if this error persists.",
          `Cap your spending on "${req.body.topCategory || "discretionary"}" next week.`,
          "Move $10 over to your target goal manually today to offset this.",
        ],
      });
    }
  });

  // Serve static assets in production or Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(
          path.resolve(process.cwd(), "index.html"),
          "utf-8"
        );
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Spectre Server running on http://localhost:${PORT}`);
  });
}

startServer();
