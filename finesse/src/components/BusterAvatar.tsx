/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";

interface BusterAvatarProps {
  status?: "good" | "warning" | "danger" | "thinking";
  size?: "sm" | "md" | "lg" | "xl";
}

export default function BusterAvatar({ status = "good", size = "md" }: BusterAvatarProps) {
  // Determine color theme based on bully's active mood
  const themeClasses = {
    good: {
      glow: "shadow-[0_0_25px_rgba(34,211,238,0.5)] border-cyan-400/40",
      accent: "text-cyan-400",
      text: "NOT_TOTAL_TRASH",
      gradient: "from-cyan-400/20 via-cyan-500/10 to-transparent",
      fill: "fill-cyan-500",
      mouthColor: "text-cyan-950",
      ringColor: "border-cyan-500/30",
    },
    warning: {
      glow: "shadow-[0_0_25px_rgba(245,158,11,0.5)] border-amber-400/40",
      accent: "text-amber-500",
      text: "WATCHING_YOUR_WALLET",
      gradient: "from-amber-400/20 via-amber-500/10 to-transparent",
      fill: "fill-amber-500",
      mouthColor: "text-amber-950",
      ringColor: "border-amber-500/30",
    },
    danger: {
      glow: "shadow-[0_0_35px_rgba(239,68,68,0.7)] border-rose-500/60 animate-pulse",
      accent: "text-rose-500",
      text: "MAX_BUDGET_DISASTER",
      gradient: "from-rose-500/35 via-rose-600/15 to-transparent",
      fill: "fill-rose-500",
      mouthColor: "text-rose-950",
      ringColor: "border-rose-500/35",
    },
    thinking: {
      glow: "shadow-[0_0_25px_rgba(168,85,247,0.5)] border-purple-400/40",
      accent: "text-purple-400",
      text: "COOKING_INSULTS",
      gradient: "from-purple-400/20 via-purple-500/10 to-transparent",
      fill: "fill-purple-500",
      mouthColor: "text-purple-950",
      ringColor: "border-purple-500/40",
    },
  }[status];

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32",
    xl: "w-40 h-40",
  }[size];

  return (
    <div className="relative flex flex-col items-center justify-center p-2" id="buster-bully-avatar">
      {/* Target scanning cyber circles */}
      <div
        className={`absolute inset-0 rounded-full border border-dashed ${themeClasses.ringColor} ${
          status === "thinking" ? "animate-spin" : "animate-[spin_12s_linear_infinite]"
        }`}
        style={{ margin: "-2px" }}
      />
      {status === "danger" && (
        <div className="absolute inset-0 -m-2 animate-ping rounded-full border border-rose-500/30 opacity-60 pointer-events-none" />
      )}

      {/* Buster Shaking & Bobbing Motion */}
      <motion.div
        className={`relative flex items-center justify-center overflow-visible ${sizeClasses}`}
        animate={
          status === "danger"
            ? {
                y: [0, -3, 3, -1, 2, 0],
                x: [0, 2, -3, 2, -1, 0],
                scale: [1, 1.04, 0.96, 1.02, 1],
              }
            : status === "thinking"
            ? {
                rotate: [0, -4, 4, -4, 0],
                scale: [1, 0.98, 1.02, 1],
              }
            : {
                y: [0, -6, 0],
                rotate: [-1, 1, -1],
              }
        }
        transition={
          status === "danger"
            ? { repeat: Infinity, duration: 0.4, ease: "easeInOut" }
            : status === "thinking"
            ? { repeat: Infinity, duration: 1.2, ease: "easeInOut" }
            : { repeat: Infinity, duration: 3.0, ease: "easeInOut" }
        }
      >
        {/* Bully Avatar Vector */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.15)]"
        >
          {/* Muscular Shoulders / Leather Jacket Base */}
          <path
            d="M 15 85 C 25 72, 40 68, 50 68 C 60 68, 75 72, 85 85 L 82 92 L 18 92 Z"
            className="fill-slate-800 stroke-slate-900"
            strokeWidth="2"
          />

          {/* Spiked Cyber Collar */}
          <path
            d="M 28 72 Q 50 82 72 72 L 72 78 Q 50 88 28 78 Z"
            className="fill-slate-950 stroke-zinc-700"
            strokeWidth="1.5"
          />
          {/* Spikes */}
          <polygon points="35,74 38,82 41,75" fill="#f8fafc" />
          <polygon points="44,76 49,84 52,77" fill="#f8fafc" />
          <polygon points="55,77 59,84 63,76" fill="#f8fafc" />

          {/* Core Bully Face Structure (Tough broad jaw) */}
          <rect x="25" y="24" width="50" height="46" rx="14" className={`${themeClasses.fill} transition-all duration-300 stroke-slate-900`} strokeWidth="3" />
          {/* Broad chin extension */}
          <path d="M 32 60 L 50 68 L 68 60 Z" className={`${themeClasses.fill} transition-all duration-300`} />

          {/* Backward Red cap with bill */}
          <path d="M 24 28 C 24 16, 76 16, 76 28 Z" fill="#ef4444" className="stroke-slate-900" strokeWidth="2.5" />
          {/* Cap bill sticking sideways */}
          <path d="M 72 24 C 88 20, 92 28, 86 34 C 80 40, 72 30, 72 24 Z" fill="#dc2626" className="stroke-slate-900" strokeWidth="2" />
          {/* Cap front plate/badge */}
          <rect x="42" y="16" width="16" height="10" rx="2" fill="#ffffff" />
          <text x="50" y="23" fontSize="8" fontWeight="bold" fontFamily="monospace" fill="#000000" textAnchor="middle">B</text>

          {/* Cyber Sunglasses (Wrap-around / Shaded) */}
          <polygon points="21,34 79,34 73,48 27,48" fill="#0f172a" className="stroke-slate-950" strokeWidth="3" />
          <polygon points="23,36 77,36 71,46 29,46" fill="#1e293b" />
          {/* Cyber glaze on glasses */}
          <line x1="30" y1="38" x2="42" y2="44" stroke="#ffffff" strokeWidth="2" opacity="0.35" />
          <line x1="58" y1="38" x2="68" y2="44" stroke={status === "danger" ? "#f43f5e" : "#38bdf8"} strokeWidth="2" opacity="0.4" />

          {/* Tough Eyebrows above glasses */}
          {status === "danger" ? (
            <g className="text-red-950">
              <path d="M 22 28 L 46 36" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M 78 28 L 54 36" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          ) : (
            <g className="text-slate-950">
              <path d="M 22 30 L 44 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              <path d="M 78 30 L 56 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}

          {/* Mouth expressions based on budget */}
          {status === "good" && (
            // Smug asymmetric smirk with single tooth
            <g className={themeClasses.mouthColor}>
              <path d="M 38 54 Q 44 58 58 52" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
              <polygon points="50,54 53,59 55,54" fill="#ffffff" />
            </g>
          )}

          {status === "warning" && (
            // Curved unhappy frown
            <path d="M 38 58 Q 50 51 62 58" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" className={themeClasses.mouthColor} />
          )}

          {status === "danger" && (
            // Huge shouting mouth with sharp teeth
            <g className={themeClasses.mouthColor}>
              <rect x="36" y="52" width="28" height="13" rx="4" fill="currentColor" />
              {/* Pointy teeth */}
              <polygon points="39,52 42,56 45,52" fill="#ffffff" />
              <polygon points="46,52 49,56 52,52" fill="#ffffff" />
              <polygon points="53,52 56,56 59,52" fill="#ffffff" />
              <polygon points="60,52 63,56 65,52" fill="#ffffff" />
              <polygon points="43,65 46,61 49,65" fill="#ffffff" />
              <polygon points="51,65 54,61 57,65" fill="#ffffff" />
            </g>
          )}

          {status === "thinking" && (
            // Chewing toothpick or waiting snort line
            <g className={themeClasses.mouthColor}>
              <line x1="38" y1="56" x2="62" y2="56" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              {/* Stick/Toothpick poking out */}
              <line x1="35" y1="56" x2="24" y2="61" stroke="#fef08a" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          )}
        </svg>

        {/* Diagonal scan glaze lines */}
        <motion.div
          className="absolute left-1/4 right-1/4 h-1 bg-white/20 blur-[1.5px] pointer-events-none"
          animate={{ top: ["25%", "75%"] }}
          transition={{ repeat: Infinity, duration: 2.0, ease: "linear" }}
        />
      </motion.div>

      {/* Buster sublabel tracking status */}
      <div className="flex flex-col items-center mt-1" id="bully-sublabels">
        <span className={`text-[10px] font-mono tracking-widest uppercase font-extrabold ${themeClasses.accent}`}>
          {themeClasses.text}
        </span>
      </div>
    </div>
  );
}
