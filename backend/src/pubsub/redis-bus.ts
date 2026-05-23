import Redis from "ioredis";
import { config } from "../config.js";
import type { TelemetryEnvelope } from "../types.js";

export class RedisBus {
  private readonly publisher = new Redis(config.redisUrl);
  private readonly subscriber = new Redis(config.redisUrl);
  private readonly channel = "telemetry:stream";

  async publish(message: TelemetryEnvelope) {
    await this.publisher.publish(this.channel, JSON.stringify(message));
  }

  async subscribe(handler: (message: TelemetryEnvelope) => void) {
    await this.subscriber.subscribe(this.channel);
    this.subscriber.on("message", (_channel, payload) => {
      const parsed = JSON.parse(payload) as TelemetryEnvelope;
      handler(parsed);
    });
  }

  async close() {
    await Promise.all([this.publisher.quit(), this.subscriber.quit()]);
  }
}

