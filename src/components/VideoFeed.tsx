"use client";
import React, { useState, useEffect, useRef } from "react";
import { Eye, Maximize2 } from "lucide-react";
import { getSocket } from "@/lib/socket";

export default function VideoFeed({ 
  apiBase, 
  filterMode = "normal", 
  overlayEnabled = false 
}: { 
  apiBase?: string;
  filterMode?: "normal" | "matrix" | "thermal";
  overlayEnabled?: boolean;
}) {
  const [connected, setConnected] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // fallback if apiBase not passed
  const base = apiBase || (typeof window !== "undefined" ? window.location.origin : "");
  const src = `${base.replace(/\/$/, "")}/video_feed`;

  useEffect(() => {
    const socket = getSocket(base);
    
    const onConnect = () => {
      console.log("Socket connected to:", base);
      setConnected(true);
    };
    const onDisconnect = () => {
      console.log("Socket disconnected from:", base);
      setConnected(false);
    };
    const onCameraFrame = (frameData: ArrayBuffer | Uint8Array) => {
      console.log("Received camera frame data:", frameData.byteLength || frameData.length, "bytes");
      if (canvasRef.current && imgRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = imgRef.current;
        
        if (ctx) {
          // Hide the HTTP stream image and show canvas
          img.style.display = 'none';
          canvas.style.display = 'block';
          
          // Convert to proper ArrayBuffer if needed
          const buffer = frameData instanceof ArrayBuffer ? frameData : frameData.buffer;
          const blob = new Blob([buffer], { type: 'image/jpeg' });
          const url = URL.createObjectURL(blob);
          
          const tempImg = new Image();
          tempImg.onload = () => {
            canvas.width = tempImg.naturalWidth;
            canvas.height = tempImg.naturalHeight;
            ctx.drawImage(tempImg, 0, 0);
            URL.revokeObjectURL(url);
            setConnected(true);
          };
          
          tempImg.onerror = () => {
            console.error("Failed to load camera frame image");
            URL.revokeObjectURL(url);
          };
          
          tempImg.src = url;
        }
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("camera_frame", onCameraFrame);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("camera_frame", onCameraFrame);
    };
  }, [base]);

  // Test HTTP stream connection
  useEffect(() => {
    const testConnection = async () => {
      try {
        console.log("Testing HTTP stream connection to:", src);
        const response = await fetch(src, { 
          method: 'HEAD',
          mode: 'cors'
        });
        console.log("HTTP stream response:", response.status);
        if (response.ok) {
          setConnected(true);
        }
      } catch (err) {
        console.error("HTTP stream connection test failed:", err);
      }
    };

    testConnection();
    const interval = setInterval(testConnection, 5000);
    return () => clearInterval(interval);
  }, [src]);

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="relative w-full bg-black border border-green-500/50 rounded-lg overflow-hidden">
      {/* Video Feed */}
      <div className="relative">
        {/* Connection Status */}
        <div className="absolute top-3 left-3 z-10">
          <div className={`px-2 py-1 rounded text-xs font-mono border ${
            connected 
              ? "bg-green-500/20 border-green-500/50 text-green-400" 
              : "bg-red-500/20 border-red-500/50 text-red-400"
          }`}>
            {connected ? "CAMERA: ONLINE" : "CAMERA: OFFLINE"}
          </div>
        </div>

        {/* Live Feed */}
        <div className="relative min-h-[400px] bg-gray-900 flex items-center justify-center">
          {/* HTTP stream image */}
          <img
            ref={imgRef}
            src={src}
            alt="Live feed"
            className="w-full h-auto max-w-full max-h-[600px] object-contain"
            onLoad={() => {
              console.log("HTTP stream image loaded successfully");
              setConnected(true);
            }}
            onError={(e) => {
              console.error("HTTP stream image failed to load:", e);
              setConnected(false);
            }}
          />
          
          {/* Canvas for socket stream (hidden by default) */}
          <canvas 
            ref={canvasRef}
            className="w-full h-auto max-w-full max-h-[600px] object-contain absolute inset-0"
            style={{ display: 'none' }}
          />
          
          {/* Loading overlay */}
          {!connected && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="text-center text-green-400/70 font-mono">
                <div className="text-lg mb-2">📹</div>
                <div>Loading Camera Feed...</div>
                <div className="text-sm mt-1 text-green-500/50">
                  Source: {src}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Overlay Controls */}
        <div className="absolute top-3 right-3 flex gap-2">
          <button className="p-2 bg-black/50 border border-green-500/30 rounded text-green-400 hover:bg-green-500/20">
            <Eye size={16} />
          </button>
          <button className="p-2 bg-black/50 border border-green-500/30 rounded text-green-400 hover:bg-green-500/20">
            <Maximize2 size={16} />
          </button>
        </div>

        {/* Timestamp */}
        <div className="absolute bottom-3 right-3 bg-black/70 border border-green-500/30 rounded px-2 py-1">
          <span className="text-green-400 font-mono text-sm">{getCurrentDate()}</span>
        </div>

        {/* Filter Overlay */}
        {filterMode === "matrix" && (
          <div className="absolute inset-0 bg-green-500/10 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/5 to-transparent"></div>
          </div>
        )}
      </div>
    </div>
  );
}
