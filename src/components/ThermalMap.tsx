"use client";
import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

export default function ThermalMap({ apiBase }: { apiBase: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hot, setHot] = useState<{ x: number; y: number; value: number } | null>(null);

  useEffect(() => {
    const socket = getSocket(apiBase);
    const onThermal = (payload: any) => {
      draw(payload);
      // find hottest
      let max = -Infinity; let xi = 0; let yi = 0;
      for (let y = 0; y < payload.height; y++) {
        for (let x = 0; x < payload.width; x++) {
          const v = payload.temps[y][x];
          if (v > max) { max = v; xi = x; yi = y; }
        }
      }
      setHot({ x: xi, y: yi, value: max });
    };
    socket.on('thermal_map', onThermal);
    return () => { socket.off('thermal_map', onThermal); };
  }, [apiBase]);

  function draw(payload: { width: number; height: number; temps: number[][] }) {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const w = 160, h = 160; canvas.width = w; canvas.height = h;
    const cellW = w / payload.width; const cellH = h / payload.height;
    for (let y = 0; y < payload.height; y++) {
      for (let x = 0; x < payload.width; x++) {
        const v = payload.temps[y][x];
        // colormap: dark -> green -> yellow -> red
        const t = Math.min(1, Math.max(0, (v - 20) / 60));
        const r = Math.floor(255 * Math.max(0, t - 0.25) * 1.33);
        const g = Math.floor(255 * (t < 0.5 ? t * 2 : (1 - (t - 0.5) * 2)));
        const b = Math.floor(60 * (1 - t));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x * cellW, y * cellH, cellW + 0.5, cellH + 0.5);
      }
    }
  }

  return (
    <div className="rounded-xl border border-green-500/20 glass neon p-3">
      <div className="text-sm text-green-300/70 mb-2 font-mono">Thermal</div>
      <canvas ref={canvasRef} className="w-full" />
      {hot && (
        <div className="text-xs text-green-300/80 mt-2 font-mono">
          Hotspot: ({hot.x},{hot.y}) — {hot.value.toFixed(1)}°
        </div>
      )}
    </div>
  );
}
