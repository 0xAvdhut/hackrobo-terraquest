"use client";
import React, { useEffect, useRef } from "react";

type MatrixRainProps = {
  columns?: number;
  opacity?: number;
};

export default function MatrixRain({ columns = 100, opacity = 0.6 }: MatrixRainProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initColumns();
    };
    window.addEventListener("resize", handleResize);

    let reducedMotion = false;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = mq.matches;
    const onMQ = (e: MediaQueryListEvent) => (reducedMotion = e.matches);
    mq.addEventListener("change", onMQ);

    // columns and drops
    const columnWidth = Math.max(10, Math.floor(width / columns));
    const maxCols = Math.floor(width / columnWidth);
    const drops: number[] = new Array(maxCols).fill(0).map(() => Math.random() * -100);
    const speeds: number[] = new Array(maxCols)
      .fill(0)
      .map(() => 1 + Math.random() * 5);

    function initColumns() {
      const cw = Math.max(10, Math.floor(width / columns));
      const n = Math.floor(width / cw);
      drops.length = 0;
      speeds.length = 0;
      for (let i = 0; i < n; i++) {
        drops.push(Math.random() * -100);
        speeds.push(1 + Math.random() * 5);
      }
    }

    const chars = "01ΛVΣ[]<>/\\\\|+-=ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#001100");
    gradient.addColorStop(0.2, "#00aa22");
    gradient.addColorStop(0.4, "#00ff44");
    gradient.addColorStop(0.6, "#00ff66");
    gradient.addColorStop(0.8, "#00ff88");
    gradient.addColorStop(1, "#00ffaa");

    function draw() {
      // fade trail
      ctx.fillStyle = `rgba(0,0,0,${reducedMotion ? 1 : 0.08})`;
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${Math.max(14, Math.floor(columnWidth * 0.9))}px var(--font-mono), 'Courier New', monospace`;
      ctx.textBaseline = "top";
      ctx.shadowColor = "rgba(2, 60, 33, 0.5)";
      ctx.shadowBlur = 15;
      for (let i = 0; i < drops.length; i++) {
        const x = i * columnWidth;
        const y = drops[i] * columnWidth * 0.9;
        ctx.fillStyle = gradient;
        const ch = chars[Math.floor(Math.random() * chars.length)];
        ctx.globalAlpha = opacity;
        ctx.fillText(ch, x, y);
        ctx.globalAlpha = 1;
        drops[i] += speeds[i] * (reducedMotion ? 0.5 : 1);
        if (y > height && Math.random() > 0.975) {
          drops[i] = Math.random() * -40;
        }
      }

      // occasional glitch flash
      if (!reducedMotion && Math.random() < 0.012) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = "rgba(0,255,136,0.2)";
        ctx.fillRect(0, Math.random() * height, width, 1 + Math.random() * 6);
        ctx.restore();
      }

      // occasional matrix-style horizontal scan lines
      if (!reducedMotion && Math.random() < 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = "rgba(31, 229, 137, 0.15)";
        const scanY = Math.random() * height;
        ctx.fillRect(0, scanY, width, 2);
        ctx.restore();
      }

      // occasional bright green flash
      if (!reducedMotion && Math.random() < 0.002) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = "rgba(17, 238, 135, 0.78)";
        ctx.fillRect(Math.random() * width, 0, 20 + Math.random() * 40, height);
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", handleResize);
      mq.removeEventListener("change", onMQ);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [columns, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{ 
        background: 'transparent',
        zIndex: 0
      }}
    />
  );
}
