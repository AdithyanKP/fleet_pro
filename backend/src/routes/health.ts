import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/health", (_request, response) => {
  response.json({
    ok: true,
    service: "drone-fleet-backend",
    timestamp: new Date().toISOString(),
  });
});

