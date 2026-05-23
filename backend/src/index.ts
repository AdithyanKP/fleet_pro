import http from "node:http";
import cors from "cors";
import express from "express";
import { config } from "./config.js";
import { RedisBus } from "./pubsub/redis-bus.js";
import { healthRouter } from "./routes/health.js";
import { createSimulatorRouter } from "./routes/simulator.js";
import { TelemetrySimulator } from "./simulator/telemetry-simulator.js";
import { DroneStore } from "./store/drone-store.js";
import { SocketGateway } from "./websocket/socket-gateway.js";

const bootstrap = async () => {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());
  app.use("/api", healthRouter);

  const server = http.createServer(app);
  const store = new DroneStore(config.initialDroneCount);
  const redisBus = new RedisBus();
  const gateway = new SocketGateway(server, () => store.getSnapshot());
  const simulator = new TelemetrySimulator(store, redisBus);
  app.use("/api", createSimulatorRouter(simulator));

  await redisBus.subscribe((event) => {
    gateway.enqueuePatch(event);
  });

  if (config.simulatorAutostart) {
    simulator.start();
  }

  server.listen(config.port, () => {
    console.log(`backend listening on http://localhost:${config.port}`);
  });

  const shutdown = async () => {
    simulator.stop();
    await redisBus.close();
    server.close();
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

bootstrap().catch((error) => {
  console.error("failed to bootstrap backend", error);
  process.exit(1);
});
