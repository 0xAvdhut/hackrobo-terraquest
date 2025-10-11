"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import CommandHelper from "./CommandHelper";

type LogItem = { level: "info" | "warn" | "error"; message: string; timestamp: string };

export default function SystemConsole({ apiBase }: { apiBase: string }) {
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [connected, setConnected] = useState<boolean>(false);
  const [input, setInput] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const socket = getSocket(apiBase);
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onLog = (payload: LogItem) => setLogs((l) => [...l, payload]);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("log", onLog);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("log", onLog);
    };
  }, [apiBase]);

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [logs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    
    // Add command to logs immediately
    setLogs((l) => [
      ...l,
      { level: "info", message: `> ${trimmed}`, timestamp: new Date().toISOString() },
    ]);
    
    try {
      // Send command to Flask server
      const response = await fetch(`${apiBase}/send_command`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command: trimmed }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setLogs((l) => [
          ...l,
          { level: "info", message: `✓ Command sent successfully`, timestamp: new Date().toISOString() },
        ]);
      } else {
        setLogs((l) => [
          ...l,
          { level: "error", message: `✗ Error: ${result.msg || 'Unknown error'}`, timestamp: new Date().toISOString() },
        ]);
      }
    } catch (error) {
      setLogs((l) => [
        ...l,
        { level: "error", message: `✗ Connection error: ${error}`, timestamp: new Date().toISOString() },
      ]);
    }
    
    setInput("");
  };

  const header = useMemo(() => {
    return connected ? "Console — LINKED" : "Console — OFFLINE";
  }, [connected]);

  return (
    <div className="space-y-4">
      <div className="bg-black border border-green-500/50 rounded-lg overflow-hidden">
        <div className="px-4 py-2 text-green-400 font-mono text-sm border-b border-green-500/30 flex items-center justify-between">
          <span>&gt;_ SYSTEM CONSOLE</span>
          <div className="flex items-center gap-2">
            <select className="bg-black border border-green-500/30 text-green-400 text-xs px-2 py-1 rounded">
              <option>All</option>
            </select>
            <div className="w-4 h-4 border border-green-500/50 rounded"></div>
          </div>
        </div>
        <div ref={containerRef} className="h-80 bg-black border border-green-500/30 m-2 rounded p-3 font-mono text-green-400 text-sm overflow-auto">
          {logs.length === 0 ? (
            <div className="text-green-400/70">System initialized. Ready for commands.</div>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="whitespace-pre-wrap mb-1">
                <span className="text-green-500/70">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                <span className={
                  log.level === "error"
                    ? "text-red-400"
                    : log.level === "warn"
                    ? "text-yellow-300"
                    : "text-green-400"
                }>
                  {log.message}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t border-green-500/30">
          <div className="text-green-400 font-mono text-xs mb-2">
            $ Enter command... (/scan, /stop, /replay)
          </div>
          <div className="text-green-500/70 font-mono text-xs mb-2">
            Available: /scan, /stop, /replay [N], /snapshot
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              aria-label="Console command"
              className="flex-1 bg-black border border-green-500/30 rounded px-3 py-2 outline-none focus:border-green-400 font-mono text-green-400"
              placeholder="Enter command..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="px-3 py-2 bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 rounded font-mono">
              EXEC
            </button>
          </form>
        </div>
      </div>
      
      <CommandHelper onSendCommand={(cmd) => {
        setInput(cmd);
        // Trigger form submission
        const form = document.querySelector('form');
        if (form) {
          form.requestSubmit();
        }
      }} />
    </div>
  );
}
