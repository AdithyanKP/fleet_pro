export const config = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  redisUrl: process.env.REDIS_URL ?? "redis://127.0.0.1:6379",
  tickMs: Number(process.env.TELEMETRY_TICK_MS ?? 2000),
  initialDroneCount: Number(process.env.INITIAL_DRONE_COUNT ?? 8),
  maxBatchMs: Number(process.env.MAX_BATCH_MS ?? 250),
  simulatorAutostart: process.env.SIMULATOR_AUTOSTART !== "false",
};
