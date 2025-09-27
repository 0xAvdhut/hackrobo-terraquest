"use client";
import VideoFeed from "../components/VideoFeed";
import SensorPanel from "../components/SensorPanel";

export default function Page() {
  const apiBase =
    process.env.NEXT_PUBLIC_API_BASE || "http://192.168.1.45:5000";

  return (
    <main className="p-6 font-sans">
      <h1 className="text-2xl font-bold mb-4">Real-time Robot Dashboard</h1>
      <p className="text-gray-500 mb-6">
        [TEAM STRAWHATS] Frontend hosted on Vercel — connects to your Pi on LAN
      </p>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
        <VideoFeed apiBase={apiBase} />
        <SensorPanel apiBase={apiBase} />
      </div>
    </main>
  );
}
