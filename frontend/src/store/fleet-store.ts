import { create } from "zustand";
import type { DroneTelemetry, DroneTelemetryPatch } from "../types";

interface FleetState {
  drones: Record<string, DroneTelemetry>;
  orderedIds: string[];
  selectedDroneIds: string[];
  connectionState: "connecting" | "connected" | "reconnecting";
  lastBatchAt?: string;
  setSnapshot: (snapshot: DroneTelemetry[]) => void;
  applyBatch: (patches: DroneTelemetryPatch[]) => void;
  setSelection: (droneIds: string[]) => void;
  setConnectionState: (state: FleetState["connectionState"]) => void;
}

const buildMap = (snapshot: DroneTelemetry[]) =>
  snapshot.reduce<Record<string, DroneTelemetry>>((accumulator, drone) => {
    accumulator[drone.id] = drone;
    return accumulator;
  }, {});

export const useFleetStore = create<FleetState>((set) => ({
  drones: {},
  orderedIds: [],
  selectedDroneIds: [],
  connectionState: "connecting",
  setSnapshot: (snapshot) =>
    set({
      drones: buildMap(snapshot),
      orderedIds: snapshot.map((drone) => drone.id),
      selectedDroneIds: snapshot.map((drone) => drone.id),
    }),
  applyBatch: (patches) =>
    set((state) => {
      if (patches.length === 0) {
        return state;
      }

      const nextDrones = { ...state.drones };

      patches.forEach((patch) => {
        const current = nextDrones[patch.id];
        if (!current) {
          return;
        }

        nextDrones[patch.id] = {
          ...current,
          ...patch.changes,
          coordinates: patch.changes.coordinates ?? current.coordinates,
          lastUpdated: patch.lastUpdated,
        };
      });

      return {
        drones: nextDrones,
        lastBatchAt: new Date().toISOString(),
      };
    }),
  setSelection: (droneIds) => set({ selectedDroneIds: droneIds }),
  setConnectionState: (connectionState) => set({ connectionState }),
}));
