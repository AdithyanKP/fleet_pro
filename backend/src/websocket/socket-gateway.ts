import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { config } from "../config.js";
import type { DroneTelemetry, DroneTelemetryPatch, TelemetryEnvelope } from "../types.js";

type SnapshotProvider = () => DroneTelemetry[];

export class SocketGateway {
  private readonly io: Server;
  private readonly activeRooms = new Map<string, number>();
  private readonly patchBuffer = new Map<string, DroneTelemetryPatch[]>();
  private readonly subscriptions = new Map<string, Set<string>>();
  private flushTimer?: NodeJS.Timeout;

  constructor(server: HttpServer, private readonly getSnapshot: SnapshotProvider) {
    this.io = new Server(server, {
      cors: {
        origin: config.corsOrigin,
      },
      transports: ["websocket", "polling"],
    });

    this.io.on("connection", (socket) => {
      socket.emit("fleet.snapshot", this.getSnapshot());

      socket.on("fleet.subscribe", (droneIds: string[]) => {
        const nextIds = new Set(droneIds);
        const previous = this.subscriptions.get(socket.id) ?? new Set<string>();

        previous.forEach((droneId) => {
          if (!nextIds.has(droneId)) {
            socket.leave(`drone:${droneId}`);
            this.trackRoom(droneId, -1);
          }
        });

        nextIds.forEach((droneId) => {
          if (!previous.has(droneId)) {
            socket.join(`drone:${droneId}`);
            this.trackRoom(droneId, 1);
          }
        });

        this.subscriptions.set(socket.id, nextIds);
      });

      socket.on("disconnect", () => {
        const subscribed = this.subscriptions.get(socket.id);
        subscribed?.forEach((droneId) => this.trackRoom(droneId, -1));
        this.subscriptions.delete(socket.id);
      });
    });
  }

  enqueuePatch(event: TelemetryEnvelope) {
    if ((this.activeRooms.get(event.droneId) ?? 0) <= 0) {
      return;
    }

    const roomName = `drone:${event.droneId}`;
    const buffered = this.patchBuffer.get(roomName) ?? [];
    buffered.push(event.payload);
    this.patchBuffer.set(roomName, buffered);

    if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => {
        const queuedRooms = Array.from(this.patchBuffer.entries());
        this.patchBuffer.clear();
        this.flushTimer = undefined;
        queuedRooms.forEach(([roomName, batch]) => {
          this.io.to(roomName).emit("telemetry.batch", batch);
        });
      }, config.maxBatchMs);
    }
  }

  private trackRoom(droneId: string, delta: 1 | -1) {
    const nextCount = Math.max((this.activeRooms.get(droneId) ?? 0) + delta, 0);
    this.activeRooms.set(droneId, nextCount);
  }
}
