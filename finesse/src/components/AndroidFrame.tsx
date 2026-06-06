/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Smartphone, Monitor, Wifi, Battery, Signal, RefreshCw, Layers, CheckCircle2, AlertOctagon } from "lucide-react";

interface AndroidFrameProps {
  children: React.ReactNode;
  isMockEnabled: boolean;
  onToggleMock: () => void;
  appStatus: "good" | "warning" | "danger";
  onSetDemoState: (mode: "onboarding" | "safe_demo" | "overspent_demo") => void;
  currentActiveLabel: "onboarding" | "safe_demo" | "overspent_demo" | "custom";
}

export default function AndroidFrame({
  children,
  isMockEnabled,
  onToggleMock,
  appStatus,
  onSetDemoState,
  currentActiveLabel,
}: AndroidFrameProps) {
  const [timeStr, setTimeStr] = useState("12:00");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Soft backgrounds matching our updated dynamic expenditure states
  const appStatusBg = {
    good: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-50/50 via-slate-50 to-slate-50 text-slate-800",
    warning: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/60 via-slate-50 to-slate-50 text-slate-800",
    danger: "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-50/60 via-slate-50 to-slate-50 text-slate-800",
  }[appStatus];

  const statusItemColor = {
    good: "text-teal-700",
    warning: "text-amber-700",
    danger: "text-rose-700",
  }[appStatus];

  const statusBorder = {
    good: "border-teal-100",
    warning: "border-amber-100",
    danger: "border-rose-150",
  }[appStatus];

  return (
    <div className={`w-full min-h-screen bg-slate-100 text-slate-800 flex flex-col items-center p-2 sm:p-4 font-sans transition-all duration-500`} id="android-canvas-root">
      
      {/* Dynamic Demo Control console and Bezel Controls */}
      <div className="w-full max-w-sm sm:max-w-md md:max-w-4xl flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3 p-3 bg-white border border-slate-200 rounded-2xl shadow-sm" id="bezel-top-control-bar">
        {/* Left indicators & screen sizes */}
        <div className="flex items-center justify-between md:justify-start gap-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[10px] font-mono font-black text-slate-600 uppercase tracking-widest">SPECTRE_LIVE_DEMO_DESK</span>
          </div>

          <button
            onClick={() => onToggleMock()}
            className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200/70 rounded-lg text-[10px] font-mono font-extrabold transition-all cursor-pointer"
            id="toggle-bezel-mode-btn"
          >
            {isMockEnabled ? (
              <>
                <Smartphone className="w-3.5 h-3.5 text-zinc-500" />
                <span>Device Frame</span>
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5 text-zinc-500" />
                <span>Expanded UI</span>
              </>
            )}
          </button>
        </div>

        {/* Demo Fast Triggers */}
        <div className="flex flex-wrap items-center gap-2 border-t md:border-t-0 border-slate-100 pt-2.5 md:pt-0" id="demo-triggers">
          <span className="text-[9px] font-mono font-extrabold text-slate-400 uppercase tracking-wider block w-full md:w-auto md:mr-1">DEMO STATE TOOGLE:</span>
          
          <button
            onClick={() => onSetDemoState("onboarding")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
              currentActiveLabel === "onboarding"
                ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-extrabold ring-1 ring-indigo-100"
                : "bg-slate-50 border-slate-200/80 text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <RefreshCw className="w-3 h-3 text-indigo-500" />
            <span>Onboarding (Form)</span>
          </button>

          <button
            onClick={() => onSetDemoState("safe_demo")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
              currentActiveLabel === "safe_demo"
                ? "bg-teal-50 border-teal-200 text-teal-700 font-extrabold ring-1 ring-teal-100"
                : "bg-slate-50 border-slate-200/80 text-slate-500 hover:text-slate-800 hover:bg-slate-100"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" />
            <span>Nico Standard (Safe)</span>
          </button>

          <button
            onClick={() => onSetDemoState("overspent_demo")}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono font-bold border transition-all cursor-pointer ${
              currentActiveLabel === "overspent_demo"
                ? "bg-rose-50 border-rose-220 text-rose-700 font-extrabold ring-1 ring-rose-100"
                : "bg-slate-50 border-slate-200/80 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />
            <span>Savage Roast (Overspent)</span>
          </button>
        </div>
      </div>

      {isMockEnabled ? (
        /* Android Phone Frame Mockup Container */
        <div 
          className={`relative w-full max-w-[400px] h-[780px] bg-slate-900 rounded-[48px] p-2.5 border-[5px] border-slate-350 shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col transition-all`}
          id="mockup-bezel-frame"
          style={{ height: "min(810px, 88vh)" }}
        >
          {/* Top Notch of Speaker/Camera */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5.5 bg-slate-900 rounded-b-xl z-50 flex items-center justify-center">
            <div className="w-10 h-1 bg-zinc-800 rounded-full mb-1" />
            <div className="w-2 h-2 bg-zinc-800 rounded-full ml-3 mb-1" />
          </div>

          {/* Device Core Screen Container */}
          <div className="w-full h-full bg-slate-50 rounded-[38px] overflow-hidden flex flex-col relative border border-slate-200">
            {/* Android simulated status bar matching active status */}
            <div className={`h-8 px-5 flex items-center justify-between text-[10px] font-sans font-bold text-slate-500 border-b select-none z-40 transition-colors ${appStatusBg} ${statusBorder}`} id="mockup-status-bar">
              <span>{timeStr}</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3 h-3 text-slate-500" />
                <Wifi className="w-3 h-3 text-slate-500" />
                <div className="flex items-center gap-0.5">
                  <span className="text-[9px]">98%</span>
                  <Battery className={`w-3.5 h-3.5 rotate-90 scale-85 ${statusItemColor}`} />
                </div>
              </div>
            </div>

            {/* Inner responsive viewport */}
            <div className={`flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col transition-colors duration-500 ${appStatusBg}`} id="simulated-app-window">
              {children}
            </div>

            {/* Simulated Android Navigation Bar */}
            <div className={`h-9 border-t flex items-center justify-around text-slate-400 z-40 select-none pb-0.5 bg-white ${statusBorder}`} id="mockup-nav-bar">
              <div className="w-10 h-8 flex items-center justify-center cursor-not-allowed opacity-50">
                <svg className="w-3 stroke-current stroke-2 fill-none" viewBox="0 0 10 16">
                  <path d="M7,2 L2,8 L7,14" />
                </svg>
              </div>
              <div className="w-3.5 h-3.5 rounded-full border border-slate-300 cursor-not-allowed opacity-60" />
              <div className="w-3 h-3 border border-slate-300 rounded-[2px] cursor-not-allowed opacity-65" />
            </div>
          </div>
        </div>
      ) : (
        /* Regular Expanded Desktop View */
        <div 
          className={`w-full max-w-sm md:max-w-4xl h-[780px] bg-slate-50 rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden transition-all duration-500 ${appStatusBg}`}
          id="mockup-expanded-frame"
          style={{ height: "min(810px, 84vh)" }}
        >
          <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
