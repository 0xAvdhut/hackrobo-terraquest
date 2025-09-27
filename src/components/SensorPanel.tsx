"use client";
import React, { useEffect, useState } from "react";
import { getSocket } from "../lib/socket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  Thermometer,
  Droplets,
  ArrowRightLeft,
  RefreshCw,
  XCircle,
  CheckCircle,
} from "lucide-react";

type SensorData = {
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
};

// Helper function to determine the color of the ultrasonic sensor display for both light and dark modes
const getDistanceColor = (distance: number) => {
  if (distance < 20)
    return "bg-red-100 border-red-300 text-red-800 dark:bg-red-900/50 dark:border-red-700 dark:text-red-200";
  if (distance < 60)
    return "bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900/50 dark:border-yellow-700 dark:text-yellow-200";
  return "bg-green-100 border-green-300 text-green-800 dark:bg-green-900/50 dark:border-green-700 dark:text-green-200";
};

// A simple progress bar component
const ProgressBar = ({
  value,
  max,
  colorClass,
}: {
  value: number;
  max: number;
  colorClass: string;
}) => (
  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
    <div
      className={`${colorClass} h-2.5 rounded-full`}
      style={{ width: `${(value / max) * 100}%` }}
    ></div>
  </div>
);

export default function SensorPanel({ apiBase }: { apiBase: string }) {
  const [data, setData] = useState<SensorData | null>(null);
  const [status, setStatus] = useState<
    "connecting" | "connected" | "disconnected"
  >("connecting");

  useEffect(() => {
    const socket = getSocket(apiBase);

    const onConnect = () => setStatus("connected");
    const onDisconnect = () => setStatus("disconnected");
    const onSensorUpdate = (d: SensorData) => setData(d);
    const onConnectError = (err: any) => console.error("socket error", err);

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("sensor_update", onSensorUpdate);
    socket.on("connect_error", onConnectError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("sensor_update", onSensorUpdate);
      socket.off("connect_error", onConnectError);
    };
  }, [apiBase]);

  const StatusIndicator = () => (
    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-4">
      {status === "connected" && (
        <CheckCircle className="h-4 w-4 text-green-500" />
      )}
      {status === "disconnected" && (
        <XCircle className="h-4 w-4 text-red-500" />
      )}
      {status === "connecting" && (
        <RefreshCw className="h-4 w-4 animate-spin" />
      )}
      <span className="capitalize">{status}</span>
    </div>
  );

  // Display a loading skeleton while waiting for the first data packet
  if (status === "connecting" && !data) {
    return (
      <div className="p-4">
        <StatusIndicator />
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="shadow-lg md:col-span-1">
              <CardHeader>
                <div className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
              </CardHeader>
              <CardContent>
                <div className="h-16 w-full bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <StatusIndicator />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* DHT11 */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-600">
              <Thermometer /> DHT11
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.DHT11 ? (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Temperature</span>
                    <span>{data.DHT11.temperature.toFixed(1)} °C</span>
                  </div>
                  <ProgressBar
                    value={data.DHT11.temperature}
                    max={50}
                    colorClass="bg-red-400"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Humidity</span>
                    <span>{data.DHT11.humidity.toFixed(1)} %</span>
                  </div>
                  <ProgressBar
                    value={data.DHT11.humidity}
                    max={100}
                    colorClass="bg-blue-400"
                  />
                </div>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No data</p>
            )}
          </CardContent>
        </Card>

        {/* MPU6050 */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <ArrowRightLeft /> MPU6050
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.MPU6050 ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  AccelX:
                </span>{" "}
                <span>{data.MPU6050.accelX}</span>
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  AccelY:
                </span>{" "}
                <span>{data.MPU6050.accelY}</span>
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  AccelZ:
                </span>{" "}
                <span>{data.MPU6050.accelZ}</span>
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  GyroX:
                </span>{" "}
                <span>{data.MPU6050.gyroX}</span>
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  GyroY:
                </span>{" "}
                <span>{data.MPU6050.gyroY}</span>
                <span className="font-semibold text-gray-600 dark:text-gray-300">
                  GyroZ:
                </span>{" "}
                <span>{data.MPU6050.gyroZ}</span>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No data</p>
            )}
          </CardContent>
        </Card>

        {/* Ultrasonic */}
        <Card className="shadow-lg md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-600">
              <Droplets /> Ultrasonic
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.Ultrasonic ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center text-xs">
                {Object.entries(data.Ultrasonic).map(([id, val]) => (
                  <div
                    key={id}
                    className={`p-2 rounded-md border font-medium transition-colors ${getDistanceColor(val)}`}
                  >
                    <div className="font-semibold">Sensor {id}</div>
                    <div className="text-lg font-bold">{val} cm</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">No data</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
