"use client";

import { useState, useEffect } from "react";

export function BootSplash() {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const steps = [
      "initializing telemetry links...",
      "loading AOI registry...",
      "establishing secure data channels...",
      "applying mission ruleset: MSC-BS-01...",
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        setProgress(((currentStep + 1) / steps.length) * 100);
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => setIsVisible(false), 500);
      }
    }, 600);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-valk-bg">
      <div className="valk-panel w-full max-w-md p-6">
        <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">
          Valkyrion Ops · Init
        </p>
        <div className="space-y-1 font-mono text-[11px] text-slate-300">
          <p>&gt; initializing telemetry links...</p>
          <p>&gt; loading AOI registry...</p>
          <p>&gt; establishing secure data channels...</p>
          <p>&gt; applying mission ruleset: MSC-BS-01...</p>
        </div>
        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-slate-900">
          <div
            className="h-full bg-valk-cyan-soft transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}


