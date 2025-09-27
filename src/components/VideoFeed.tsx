"use client";
import React, { useState, useEffect } from "react";

export default function VideoFeed({ apiBase }: { apiBase?: string }) {
  const [key, setKey] = useState(0);

  // fallback if apiBase not passed
  const base =
    apiBase || (typeof window !== "undefined" ? window.location.origin : "");
  const src = `${base.replace(/\/$/, "")}/video_feed`;

  useEffect(() => {
    const interval = setInterval(() => setKey((k) => k + 1), 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full flex flex-col items-center">
      <h2 className="text-xl font-semibold mb-3">Live Camera</h2>
      <img
        key={key}
        src={src}
        alt="Live feed"
        className="rounded-xl border shadow-lg w-full max-w-3xl"
      />
    </div>
  );
}
