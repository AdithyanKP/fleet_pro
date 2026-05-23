import type { Coordinates, DroneTelemetry, DroneTelemetryPatch } from "../types.js";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const round = (value: number, digits = 5) => Number(value.toFixed(digits));

const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export class DroneStore {
  private readonly drones = new Map<string, DroneTelemetry>();

  constructor(count: number) {
    for (let index = 1; index <= count; index += 1) {
      const id = `DRN-${String(index).padStart(3, "0")}`;
      this.drones.set(id, {
        id,
        name: `Survey Drone ${index}`,
        battery: round(randomRange(58, 100), 1),
        speed: round(randomRange(24, 42), 1),
        altitude: round(randomRange(110, 260), 1),
        status: "online",
        coordinates: {
          lat: round(randomRange(37.764, 37.794), 6),
          lng: round(randomRange(-122.449, -122.394), 6),
        },
        heading: round(randomRange(0, 359), 1),
        lastUpdated: new Date().toISOString(),
      });
    }
  }

  getSnapshot() {
    return Array.from(this.drones.values());
  }

  getDrone(id: string) {
    return this.drones.get(id);
  }

  applySimulationTick(id: string) {
    const current = this.drones.get(id);
    if (!current) {
      return null;
    }

    const changes: DroneTelemetryPatch["changes"] = {};

    const nextCoordinates = this.moveCoordinates(current.coordinates, current.status);
    if (
      nextCoordinates.lat !== current.coordinates.lat ||
      nextCoordinates.lng !== current.coordinates.lng
    ) {
      changes.coordinates = nextCoordinates;
    }

    const nextBattery = clamp(round(current.battery - randomRange(0.2, 1.3), 1), 0, 100);
    if (nextBattery !== current.battery) {
      changes.battery = nextBattery;
    }

    const nextStatus =
      nextBattery <= 3 ? "offline" : Math.random() > 0.96 ? "offline" : "online";
    if (nextStatus !== current.status) {
      changes.status = nextStatus;
    }

    const nextSpeed =
      nextStatus === "offline" ? 0 : clamp(round(current.speed + randomRange(-4, 4), 1), 8, 55);
    if (nextSpeed !== current.speed) {
      changes.speed = nextSpeed;
    }

    const nextAltitude =
      nextStatus === "offline"
        ? clamp(round(current.altitude - randomRange(8, 15), 1), 0, 320)
        : clamp(round(current.altitude + randomRange(-12, 12), 1), 70, 320);
    if (nextAltitude !== current.altitude) {
      changes.altitude = nextAltitude;
    }

    const nextHeading = nextStatus === "offline" ? current.heading : round((current.heading + randomRange(-20, 20) + 360) % 360, 1);
    if (nextHeading !== current.heading) {
      changes.heading = nextHeading;
    }

    const lastUpdated = new Date().toISOString();
    const updated: DroneTelemetry = {
      ...current,
      ...changes,
      lastUpdated,
    };

    this.drones.set(id, updated);

    return {
      id,
      changes,
      lastUpdated,
    } satisfies DroneTelemetryPatch;
  }

  private moveCoordinates(point: Coordinates, status: DroneTelemetry["status"]) {
    if (status === "offline") {
      return point;
    }

    return {
      lat: round(point.lat + randomRange(-0.0014, 0.0014), 6),
      lng: round(point.lng + randomRange(-0.0014, 0.0014), 6),
    };
  }
}

