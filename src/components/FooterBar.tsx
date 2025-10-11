"use client";
import React from "react";

export default function FooterBar() {
  return (
    <footer className="mt-4 border-t border-green-500/10 glass text-xs text-green-300/70">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between">
        <div>STATUS: <span className="text-primary">Operational</span></div>
        <div>Press A for Auto, Space to stop</div>
      </div>
    </footer>
  );
}
