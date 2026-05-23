import { Router } from "express";
import type { TelemetrySimulator } from "../simulator/telemetry-simulator.js";

export const createSimulatorRouter = (simulator: TelemetrySimulator) => {
  const router = Router();

  router.get("/simulator", (_request, response) => {
    response.json(simulator.getStatus());
  });

  router.post("/simulator/start", (_request, response) => {
    const started = simulator.start();
    response.json({
      action: "start",
      started,
      ...simulator.getStatus(),
    });
  });

  router.post("/simulator/stop", (_request, response) => {
    const stopped = simulator.stop();
    response.json({
      action: "stop",
      stopped,
      ...simulator.getStatus(),
    });
  });

  router.post("/simulator/tick", async (_request, response) => {
    const result = await simulator.runTick();
    response.json({
      action: "tick",
      running: simulator.getStatus().running,
      ...result,
    });
  });

  return router;
};
