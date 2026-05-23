import { config } from "../config.js";
import { DroneStore } from "../store/drone-store.js";
import type { TelemetryEnvelope } from "../types.js";
import { RedisBus } from "../pubsub/redis-bus.js";

export class TelemetrySimulator {
  private timer?: NodeJS.Timeout;
  private tickCount = 0;

  constructor(
    private readonly store: DroneStore,
    private readonly redisBus: RedisBus,
  ) {}

  start() {
    if (this.timer) {
      return false;
    }

    this.timer = setInterval(async () => {
      await this.runTick();
    }, config.tickMs);

    return true;
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
      return true;
    }

    return false;
  }

  async runTick() {
    const drones = this.store.getSnapshot();
    let published = 0;

    await Promise.all(
      drones.map(async (drone) => {
        const patch = this.store.applySimulationTick(drone.id);
        if (!patch || Object.keys(patch.changes).length === 0) {
          return;
        }

        const message: TelemetryEnvelope = {
          type: "telemetry.patch",
          droneId: drone.id,
          timestamp: patch.lastUpdated,
          payload: patch,
        };

        published += 1;
        await this.redisBus.publish(message);
      }),
    );

    this.tickCount += 1;

    return {
      tickCount: this.tickCount,
      published,
      droneCount: drones.length,
      timestamp: new Date().toISOString(),
    };
  }

  getStatus() {
    return {
      running: Boolean(this.timer),
      tickMs: config.tickMs,
      tickCount: this.tickCount,
      droneCount: this.store.getSnapshot().length,
    };
  }
}
