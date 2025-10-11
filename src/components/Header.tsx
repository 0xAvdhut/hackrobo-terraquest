"use client";
import React from "react";
import { Settings, Wifi, Battery } from "lucide-react";

export default function Header({
  projectTitle,
  batteryPercent = 85,
  networkState = "connecting",
  onOpenSettings,
}: {
  projectTitle: string;
  batteryPercent?: number;
  networkState?: "connected" | "disconnected" | "connecting";
  onOpenSettings?: () => void;
}) {
  return (
    <header className="sticky top-0 z-10 bg-black border-b border-green-500/30">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <div className="text-green-400 font-mono text-3xl font-bold leading-none">
            [M] MATRIX RECON UNIT TEST
          </div>
          <div className="text-green-300/80 font-mono text-lg">{projectTitle}</div>
        </div>
        <div className="flex items-center gap-6 text-sm font-mono">
          <div className="bg-green-500/20 border border-green-500/50 px-3 py-1 rounded text-green-400">
            MODE: MANUAL
          </div>
          <div aria-label="Network status" className="flex items-center gap-2 text-green-400">
            <Wifi className="text-green-400" size={18} />
            <span className="capitalize">{networkState}...</span>
          </div>
          <div aria-label="Battery" className="flex items-center gap-2 text-green-400">
            <Battery className="text-green-400" size={18} />
            <span>{batteryPercent}%</span>
          </div>
          <button
            aria-label="Open settings"
            onClick={onOpenSettings}
            className="p-2 text-green-400 hover:text-green-300 hover:bg-green-500/10 rounded"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
