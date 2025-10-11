"use client";
import React from "react";

interface CommandHelperProps {
  onSendCommand: (command: string) => void;
}

export default function CommandHelper({ onSendCommand }: CommandHelperProps) {
  const commonCommands = [
    { name: "Scan", command: "/scan", description: "Start sensor scan" },
    { name: "Stop", command: "/stop", description: "Stop current operation" },
    { name: "Replay", command: "/replay", description: "Replay last sequence" },
    { name: "Snapshot", command: "/snapshot", description: "Take image snapshot" },
    { name: "Status", command: "/status", description: "Get system status" },
    { name: "Reset", command: "/reset", description: "Reset all systems" },
  ];

  return (
    <div className="bg-black border border-green-500/50 rounded-lg p-3">
      <div className="text-green-400 font-mono text-sm font-bold mb-3">QUICK COMMANDS</div>
      <div className="grid grid-cols-2 gap-2">
        {commonCommands.map((cmd) => (
          <button
            key={cmd.command}
            onClick={() => onSendCommand(cmd.command)}
            className="text-left p-2 bg-green-500/10 border border-green-500/30 rounded text-green-400 hover:bg-green-500/20 transition-colors"
            title={cmd.description}
          >
            <div className="font-mono text-xs font-bold">{cmd.name}</div>
            <div className="font-mono text-xs text-green-500/70">{cmd.command}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
