import { io, type Socket } from "socket.io-client";
import { useFleetStore } from "../store/fleet-store";
import type { DroneTelemetry, DroneTelemetryPatch } from "../types";

const backendUrl = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:4000";

let socket: Socket | undefined;

export const connectFleetSocket = () => {
  if (socket) {
    return socket;
  }

  const store = useFleetStore.getState();
  socket = io(backendUrl, {
    transports: ["websocket"],
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  });

  socket.on("connect", () => {
    useFleetStore.getState().setConnectionState("connected");
    const selection = useFleetStore.getState().selectedDroneIds;
    socket?.emit("fleet.subscribe", selection);
  });

  socket.on("disconnect", () => {
    useFleetStore.getState().setConnectionState("reconnecting");
  });

  socket.io.on("reconnect_attempt", () => {
    useFleetStore.getState().setConnectionState("reconnecting");
  });

  socket.on("fleet.snapshot", (snapshot: DroneTelemetry[]) => {
    useFleetStore.getState().setSnapshot(snapshot);
    socket?.emit("fleet.subscribe", useFleetStore.getState().selectedDroneIds);
  });

  socket.on("telemetry.batch", (patches: DroneTelemetryPatch[]) => {
    useFleetStore.getState().applyBatch(patches);
  });

  store.setConnectionState("connecting");
  return socket;
};

export const updateServerSubscription = (droneIds: string[]) => {
  socket?.emit("fleet.subscribe", droneIds);
};

