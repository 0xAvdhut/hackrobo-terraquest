"use client";
import React, { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

interface MapConfig {
  size_cells: number;
  resolution_cm: number;
}

interface RobotState {
  x_cm: number;
  y_cm: number;
  heading_deg: number;
}

interface MapUpdate {
  robot_position: RobotState;
  robot_path: Array<[number, number]>;
  map_grid: number[][];
  map_config: MapConfig;
}

export default function OccupancyMap({ apiBase }: { apiBase: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mapData, setMapData] = useState<MapUpdate | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = getSocket(apiBase);
    
    const onConnect = () => {
      console.log("Socket connected for mapping:", apiBase);
      setConnected(true);
    };
    
    const onDisconnect = () => {
      console.log("Socket disconnected for mapping:", apiBase);
      setConnected(false);
    };
    
    const onMapUpdate = (payload: MapUpdate) => {
      console.log("Received map update:", payload);
      setMapData(payload);
      drawMap(payload);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("map_update", onMapUpdate);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("map_update", onMapUpdate);
    };
  }, [apiBase]);

  function drawMap(data: MapUpdate) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { map_grid, map_config, robot_position, robot_path } = data;
    const { size_cells } = map_config;
    
    // Set canvas size
    const canvasSize = 400;
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    
    const cellSize = canvasSize / size_cells;
    
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvasSize, canvasSize);
    
    // Draw grid cells
    for (let y = 0; y < size_cells; y++) {
      for (let x = 0; x < size_cells; x++) {
        const cellValue = map_grid[y][x];
        const pixelX = x * cellSize;
        const pixelY = y * cellSize;
        
        if (cellValue === 1) {
          // Free space - dark green
          ctx.fillStyle = '#003300';
        } else if (cellValue === 2) {
          // Occupied - red
          ctx.fillStyle = '#660000';
        } else {
          // Unknown - black
          ctx.fillStyle = '#000000';
        }
        
        ctx.fillRect(pixelX, pixelY, cellSize, cellSize);
        
        // Draw grid lines
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(pixelX, pixelY, cellSize, cellSize);
      }
    }
    
    // Draw robot path
    if (robot_path && robot_path.length > 1) {
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      
      for (let i = 0; i < robot_path.length; i++) {
        const [x_cm, y_cm] = robot_path[i];
        const pixelX = (x_cm / map_config.resolution_cm) * cellSize;
        const pixelY = (y_cm / map_config.resolution_cm) * cellSize;
        
        if (i === 0) {
          ctx.moveTo(pixelX, pixelY);
        } else {
          ctx.lineTo(pixelX, pixelY);
        }
      }
      ctx.stroke();
    }
    
    // Draw robot position
    const robotPixelX = (robot_position.x_cm / map_config.resolution_cm) * cellSize;
    const robotPixelY = (robot_position.y_cm / map_config.resolution_cm) * cellSize;
    
    // Robot body (circle)
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.arc(robotPixelX, robotPixelY, cellSize * 0.4, 0, 2 * Math.PI);
    ctx.fill();
    
    // Robot heading (line)
    const headingRad = (robot_position.heading_deg * Math.PI) / 180;
    const lineLength = cellSize * 0.8;
    const endX = robotPixelX + Math.cos(headingRad) * lineLength;
    const endY = robotPixelY + Math.sin(headingRad) * lineLength;
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(robotPixelX, robotPixelY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    
    // Robot center dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(robotPixelX, robotPixelY, 2, 0, 2 * Math.PI);
    ctx.fill();
  }

  return (
    <div className="rounded-xl border border-green-500/20 glass neon p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-primary">Occupancy Map</div>
        <div className={`px-2 py-1 rounded text-xs font-mono border ${
          connected 
            ? "bg-green-500/20 border-green-500/50 text-green-400" 
            : "bg-red-500/20 border-red-500/50 text-red-400"
        }`}>
          {connected ? "MAPPING: ONLINE" : "MAPPING: OFFLINE"}
        </div>
      </div>
      
      <div className="relative">
        <canvas 
          ref={canvasRef} 
          className="w-full border border-green-500/30 rounded"
          style={{ maxHeight: '400px' }}
        />
        
        {!connected && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded">
            <div className="text-center text-green-400/70 font-mono">
              <div className="text-lg mb-2">🗺️</div>
              <div>Waiting for Map Data...</div>
            </div>
          </div>
        )}
      </div>
      
      {/* Map Legend */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-black border border-gray-600"></div>
          <span className="text-gray-400">Unknown</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-900 border border-green-600"></div>
          <span className="text-green-400">Free</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-900 border border-red-600"></div>
          <span className="text-red-400">Obstacle</span>
        </div>
      </div>
      
      {/* Robot Status */}
      {mapData && (
        <div className="mt-3 text-xs font-mono text-green-300/80">
          <div>Position: ({mapData.robot_position.x_cm.toFixed(1)}, {mapData.robot_position.y_cm.toFixed(1)}) cm</div>
          <div>Heading: {mapData.robot_position.heading_deg.toFixed(1)}°</div>
          <div>Path Points: {mapData.robot_path.length}</div>
        </div>
      )}
    </div>
  );
}
