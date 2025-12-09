"use client";

import { useEffect, useState } from "react";

export function StatusFooter() {
  const [utcTime, setUtcTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setUtcTime(new Date().toISOString().slice(11, 19) + "Z");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="mt-auto border-t border-slate-800/70 bg-slate-950/80 px-4 py-2 text-[10px] text-slate-400">
      <div className="flex items-center justify-between font-mono">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="valk-status-dot-active" />
            DATA LINK: STABLE
          </span>
          <span>|</span>
          <span>SYSTEM MODE: SIMULATION</span>
        </div>
        <div className="flex items-center gap-4">
          <span>UTC: {utcTime}</span>
        </div>
      </div>
    </footer>
  );
}


