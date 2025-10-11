"use client";
import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

export default function AnomalyChart({ apiBase }: { apiBase: string }) {
  const [points, setPoints] = useState<{ t: number; v: number }[]>([]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const socket = getSocket(apiBase);
    const onAnomaly = (payload: any) => {
      setPoints((p) => [...p.slice(-120), { t: Date.now(), v: payload.severity ?? 0 }]);
    };
    socket.on('anomaly', onAnomaly);
    return () => { socket.off('anomaly', onAnomaly); };
  }, [apiBase]);

  const width = 280, height = 80;
  const minT = points.length ? points[0].t : Date.now();
  const maxT = points.length ? points[points.length - 1].t : minT + 1;
  const span = Math.max(1, maxT - minT);

  const pathD = points.map((p, i) => {
    const x = ((p.t - minT) / span) * (width - 10) + 5;
    const y = height - 10 - (p.v * (height - 20));
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="rounded-xl border border-green-500/20 glass neon p-3">
      <div className="text-sm text-green-300/70 mb-2 font-mono">Anomalies</div>
      <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className="w-full h-20">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00ff6a" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#00ff6a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width={width} height={height} fill="none" />
        <path d={pathD} stroke="#00ff6a" strokeWidth="2" fill="none" />
        {points.length > 1 && (
          <path d={`${pathD} L ${width} ${height} L 0 ${height} Z`} fill="url(#g)" opacity="0.2" />
        )}
      </svg>
    </div>
  );
}
