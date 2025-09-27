import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export function getSocket(apiBase: string) {
  if (socket) return socket;

  const url = apiBase || window.location.origin;

  socket = io(url, {
    transports: ["websocket", "polling"],
    withCredentials: true,
    reconnection: true, // enable automatic reconnection
    reconnectionAttempts: Infinity, // keep trying forever
    reconnectionDelay: 1000, // start with 1s delay
    reconnectionDelayMax: 5000, // max delay 5s
  });

  socket.on("connect", () => {
    console.log("Socket connected:", socket!.id);
  });

  socket.on("disconnect", (reason) => {
    console.warn("Socket disconnected:", reason);
  });

  socket.on("connect_error", (err) => {
    console.error("Socket connection error:", err.message);
  });

  return socket;
}
