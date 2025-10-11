"use client";
import React, { useState, useEffect } from "react";

export default function MissionStatus() {
  const [data, setData] = useState({
    voltage: 11.8,
    currentDraw: 0.0,
    anomalies: 0,
    mode: "MANUAL"
  });

  // Mock data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => ({
        ...prev,
        voltage: 11.8 + (Math.random() - 0.5) * 0.2,
        currentDraw: Math.max(0, prev.currentDraw + (Math.random() - 0.5) * 0.1),
        anomalies: Math.floor(Math.random() * 3)
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-black border border-green-500/50 rounded-lg p-4">
      <div className="text-green-400 font-mono text-sm font-bold mb-3">MISSION STATUS</div>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-green-300 font-mono text-lg font-bold">{data.voltage.toFixed(1)}V</div>
          <div className="text-green-500/70 font-mono text-xs">Voltage</div>
        </div>
        <div className="text-center">
          <div className="text-green-300 font-mono text-lg font-bold">{data.currentDraw.toFixed(1)}A</div>
          <div className="text-green-500/70 font-mono text-xs">Current Draw</div>
        </div>
        <div className="text-center">
          <div className="text-green-300 font-mono text-lg font-bold">{data.anomalies}</div>
          <div className="text-green-500/70 font-mono text-xs">Anomalies</div>
        </div>
        <div className="text-center">
          <div className="text-green-300 font-mono text-lg font-bold">{data.mode}</div>
          <div className="text-green-500/70 font-mono text-xs">Mode</div>
        </div>
      </div>
    </div>
  );
}
