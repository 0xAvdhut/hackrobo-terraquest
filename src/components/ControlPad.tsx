"use client";
import React, { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

type Direction = "up" | "down" | "left" | "right";

export default function ControlPad({ apiBase }: { apiBase: string }) {
  const [speed, setSpeed] = useState<number>(120);
  const [auto, setAuto] = useState<boolean>(false);

  const sendCommand = async (action: string, params: any = {}) => {
    try {
      const response = await fetch(`${apiBase}/send_command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action, ...params }),
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Command result:', result);
      } else {
        console.error('Command failed:', response.statusText);
      }
    } catch (error) {
      console.error('Error sending command:', error);
    }
  };

  const emitMove = (dir: Direction | "stop") => {
    switch (dir) {
      case "up":
        sendCommand("move_forward", { distance_cm: 20 });
        break;
      case "down":
        sendCommand("move_forward", { distance_cm: -20 }); // Move backward
        break;
      case "left":
        sendCommand("turn", { angle_deg: -30 }); // Turn left
        break;
      case "right":
        sendCommand("turn", { angle_deg: 30 }); // Turn right
        break;
      case "stop":
        sendCommand("stop");
        break;
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.repeat) return;
      switch (e.key) {
        case "ArrowUp":
          emitMove("up");
          break;
        case "ArrowDown":
          emitMove("down");
          break;
        case "ArrowLeft":
          emitMove("left");
          break;
        case "ArrowRight":
          emitMove("right");
          break;
        case " ":
          emitMove("stop");
          break;
        case "a":
        case "A":
          setAuto((v) => {
            const next = !v;
            getSocket(apiBase).emit("control", { type: "mode", action: next ? "auto_on" : "auto_off" });
            return next;
          });
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [apiBase, speed]);

  return (
    <div className="rounded-xl border border-green-500/20 glass neon p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-primary">Controls</div>
        <label className="flex items-center gap-2 text-sm">
          <input
            aria-label="Auto mode"
            type="checkbox"
            checked={auto}
            onChange={(e) => {
              const next = e.target.checked;
              setAuto(next);
              getSocket(apiBase).emit("control", { type: "mode", action: next ? "auto_on" : "auto_off" });
            }}
          />
          Auto
        </label>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div />
        <button
          aria-label="Move up"
          className="py-3 rounded-md bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
          onClick={() => emitMove("up")}
        >
          ↑
        </button>
        <div />
        <button
          aria-label="Move left"
          className="py-3 rounded-md bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
          onClick={() => emitMove("left")}
        >
          ←
        </button>
        <button
          aria-label="Stop"
          className="py-3 rounded-md bg-danger/20 text-danger border border-danger/40 hover:bg-danger/30"
          onClick={() => emitMove("stop")}
        >
          ■
        </button>
        <button
          aria-label="Move right"
          className="py-3 rounded-md bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
          onClick={() => emitMove("right")}
        >
          →
        </button>
        <div />
        <button
          aria-label="Move down"
          className="py-3 rounded-md bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30"
          onClick={() => emitMove("down")}
        >
          ↓
        </button>
        <div />
      </div>
      <div className="mt-4">
        <label className="block text-sm mb-1">Speed: {speed}</label>
        <input
          aria-label="Speed slider"
          type="range"
          min={60}
          max={255}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full"
        />
      </div>
      <div className="text-xs text-green-300/70 mt-2 font-mono">
        Hints: arrows to move, space to stop, A to toggle auto
      </div>
    </div>
  );
}
