"use client";
import React from "react";
import { AlertTriangle } from "lucide-react";

export default function ThermalAnomalyPanels() {
  return (
    <div className="space-y-3">
      {/* Thermal Data Panel */}
      <div className="bg-black border border-green-500/50 rounded-lg p-4">
        <div className="text-green-400 font-mono text-sm font-bold mb-2">THERMAL DATA</div>
        <div className="text-green-500/70 font-mono text-sm">
          No thermal data available
        </div>
      </div>

      {/* Anomaly Detection Panel */}
      <div className="bg-black border border-green-500/50 rounded-lg p-4">
        <div className="text-green-400 font-mono text-sm font-bold mb-2">ANOMALY DETECTION</div>
        <div className="flex items-center gap-2 text-green-500/70 font-mono text-sm">
          <AlertTriangle className="text-green-400" size={16} />
          <span>No anomalies detected</span>
        </div>
      </div>
    </div>
  );
}
