"use client";
import React, { useEffect, useState } from "react";
import { getSocket } from "../lib/socket";
import {
  Thermometer,
  Zap,
  Compass,
  Wifi,
  Target,
  RefreshCw,
  XCircle,
  CheckCircle,
} from "lucide-react";

type SensorData = {
  temperature?: number;
  gasLevel?: number;
  tiltAngle?: number;
  emf?: number;
  proximity?: number;
  // Support for various sensor formats from your server
  DHT11?: { temperature: number; humidity: number };
  MPU6050?: {
    accelX: number;
    accelY: number;
    accelZ: number;
    gyroX: number;
    gyroY: number;
    gyroZ: number;
  };
  Ultrasonic?: Record<string, number>;
  // Direct sensor values
  temp?: number;
  gas?: number;
  tilt?: number;
  emf?: number;
  distance?: number;
};

// Helper function to get status indicator color
const getStatusColor = (value: number, warnThreshold: number, dangerThreshold: number) => {
  if (value >= dangerThreshold) return "bg-red-500";
  if (value >= warnThreshold) return "bg-yellow-500";
  return "bg-green-500";
};

// Sensor module component
const SensorModule = ({ 
  title, 
  icon: Icon, 
  value, 
  unit, 
  warnThreshold, 
  dangerThreshold, 
  status 
}: {
  title: string;
  icon: React.ComponentType<any>;
  value: number;
  unit: string;
  warnThreshold: number;
  dangerThreshold: number;
  status: "normal" | "warn" | "danger";
}) => (
  <div className="bg-black border border-green-500/50 rounded-lg p-3 relative">
    <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${
      status === "danger" ? "bg-red-500" : status === "warn" ? "bg-yellow-500" : "bg-green-500"
    }`}></div>
    <div className="flex items-center gap-2 mb-2">
      <Icon className="text-green-400" size={16} />
      <span className="text-green-400 font-mono text-xs font-bold">{title}</span>
    </div>
    <div className="text-green-300 font-mono text-lg font-bold mb-1">
      {value.toFixed(1)} {unit}
    </div>
    <div className="text-green-500/70 font-mono text-xs">
      <div>Warn: {warnThreshold}</div>
      <div>Danger: {dangerThreshold}</div>
    </div>
  </div>
);

export default function SensorPanel({ apiBase }: { apiBase: string }) {
  const [data, setData] = useState<SensorData>({
    temperature: 25.0,
    gasLevel: 120.0,
    tiltAngle: 0.0,
    emf: 35.0,
    proximity: 50.0,
  });
  const [connected, setConnected] = useState(false);

  // Connect to socket and listen for sensor updates
  useEffect(() => {
    const socket = getSocket(apiBase);
    
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    const onSensorUpdate = (sensorData: any) => {
      console.log("Sensor data received:", sensorData);
      setData(prevData => {
        // Handle different sensor data formats from your server
        const newData = { ...prevData };
        
        // Direct sensor values
        if (sensorData.temp !== undefined) newData.temperature = sensorData.temp;
        if (sensorData.gas !== undefined) newData.gasLevel = sensorData.gas;
        if (sensorData.tilt !== undefined) newData.tiltAngle = sensorData.tilt;
        if (sensorData.emf !== undefined) newData.emf = sensorData.emf;
        if (sensorData.distance !== undefined) newData.proximity = sensorData.distance;
        
        // DHT11 sensor data
        if (sensorData.DHT11?.temperature !== undefined) {
          newData.temperature = sensorData.DHT11.temperature;
        }
        
        // MPU6050 sensor data - calculate tilt from accelerometer
        if (sensorData.MPU6050) {
          const { accelX, accelY, accelZ } = sensorData.MPU6050;
          const tilt = Math.atan2(accelY, Math.sqrt(accelX * accelX + accelZ * accelZ)) * (180 / Math.PI);
          newData.tiltAngle = Math.abs(tilt);
        }
        
        // Ultrasonic sensor data - use first sensor value
        if (sensorData.Ultrasonic) {
          const distances = Object.values(sensorData.Ultrasonic);
          if (distances.length > 0) {
            newData.proximity = distances[0] as number;
          }
        }
        
        return newData;
      });
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("sensor_update", onSensorUpdate);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("sensor_update", onSensorUpdate);
    };
  }, [apiBase]);

  const getStatus = (value: number, warnThreshold: number, dangerThreshold: number) => {
    if (value >= dangerThreshold) return "danger";
    if (value >= warnThreshold) return "warn";
    return "normal";
  };

  return (
    <div className="space-y-3">
      {/* Connection Status */}
      <div className="text-center">
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border ${
          connected 
            ? "bg-green-500/20 border-green-500/50 text-green-400" 
            : "bg-red-500/20 border-red-500/50 text-red-400"
        }`}>
          {connected ? <CheckCircle size={12} /> : <XCircle size={12} />}
          {connected ? "SENSORS: ONLINE" : "SENSORS: OFFLINE"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <SensorModule
          title="TEMPERATURE"
          icon={Thermometer}
          value={data.temperature || 25.0}
          unit="°C"
          warnThreshold={45}
          dangerThreshold={60}
          status={getStatus(data.temperature || 25.0, 45, 60)}
        />
        <SensorModule
          title="GAS LEVEL"
          icon={Zap}
          value={data.gasLevel || 120.0}
          unit="ppm"
          warnThreshold={200}
          dangerThreshold={400}
          status={getStatus(data.gasLevel || 120.0, 200, 400)}
        />
        <SensorModule
          title="TILT ANGLE"
          icon={Compass}
          value={data.tiltAngle || 0.0}
          unit="°"
          warnThreshold={15}
          dangerThreshold={30}
          status={getStatus(data.tiltAngle || 0.0, 15, 30)}
        />
        <SensorModule
          title="EMF"
          icon={Wifi}
          value={data.emf || 35.0}
          unit="µT"
          warnThreshold={50}
          dangerThreshold={120}
          status={getStatus(data.emf || 35.0, 50, 120)}
        />
      </div>
      <div className="grid grid-cols-1">
        <SensorModule
          title="PROXIMITY"
          icon={Target}
          value={data.proximity || 50.0}
          unit="cm"
          warnThreshold={30}
          dangerThreshold={10}
          status={getStatus(data.proximity || 50.0, 30, 10)}
        />
      </div>
    </div>
  );
}
