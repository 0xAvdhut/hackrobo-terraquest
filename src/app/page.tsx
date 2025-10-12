"use client";
import React from "react";
import VideoFeed from "../components/VideoFeed";
import SensorPanel from "../components/SensorPanel";
import MatrixRain from "@/components/MatrixRain";
import Header from "@/components/Header";
import FooterBar from "@/components/FooterBar";
import SystemConsole from "@/components/SystemConsole";
import ControlPad from "@/components/ControlPad";
import SettingsModal from "@/components/SettingsModal";
import { useApiBase } from "@/lib/useApiBase";
import MissionStatus from "@/components/MissionStatus";
import ThermalAnomalyPanels from "@/components/ThermalAnomalyPanels";
import OccupancyMap from "@/components/OccupancyMap";

export default function Page() {
  const [apiBase, setApiBase] = useApiBase(
    process.env.NEXT_PUBLIC_API_BASE || "http://10.130.194.65:5000/"
  );
  const [settingsOpen, setSettingsOpen] = React.useState(false);

  return (
    <main className="min-h-screen bg-black text-green-400 relative">
      <MatrixRain />
      <div className="relative z-10">
        <Header
          projectTitle="Project Sentinel"
          onOpenSettings={() => setSettingsOpen(true)}
        />
  c      <div className="mx-auto max-w-7xl px-4 py-6 grid gap-4 grid-cols-12">
        {/* Left panel - System Console */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <SystemConsole apiBase={apiBase}  />
          <ControlPad apiBase={apiBase} />
        </div>

        {/* Center panel - Video Feed */}
        <div className="col-span-12 lg:col-span-6">
          <VideoFeed apiBase={apiBase} filterMode="matrix" overlayEnabled={true} />
        </div>

        {/* Right panel - Sensors and Map */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          <OccupancyMap apiBase={apiBase} />
          <SensorPanel apiBase={apiBase} />
        </div>
      </div>

      {/* Bottom panels */}
      <div className="mx-auto max-w-7xl px-4 pb-6 grid gap-4 grid-cols-12">
        {/* Mission Status */}
        <div className="col-span-12 md:col-span-4">
          <MissionStatus />
        </div>

        {/* Thermal and Anomaly Panels */}
        <div className="col-span-12 md:col-span-8">
          <ThermalAnomalyPanels />
        </div>
      </div>

        <FooterBar />

        <SettingsModal
          open={settingsOpen}
          apiBase={apiBase}
          onClose={() => setSettingsOpen(false)}
          onSave={(v) => setApiBase(v)}
        />
      </div>
    </main>
  );
}
