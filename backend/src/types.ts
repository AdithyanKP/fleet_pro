export type DroneStatus = "online" | "offline";

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DroneTelemetry {
  id: string;
  name: string;
  battery: number;
  speed: number;
  altitude: number;
  status: DroneStatus;
  coordinates: Coordinates;
  heading: number;
  lastUpdated: string;
}

export interface DroneTelemetryPatch {
  id: string;
  changes: Partial<Omit<DroneTelemetry, "id" | "name">>;
  lastUpdated: string;
}

export interface TelemetryEnvelope {
  type: "telemetry.patch";
  droneId: string;
  timestamp: string;
  payload: DroneTelemetryPatch;
}

