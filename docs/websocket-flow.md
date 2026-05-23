# WebSocket Flow

## Connection lifecycle

1. The browser connects to the backend through `socket.io`.
2. The server sends `fleet.snapshot` with the full starting fleet state.
3. The client sends `fleet.subscribe` with the active drone IDs it wants live updates for.
4. The backend tracks room membership per drone and only keeps hot streams for actively viewed drones.
5. Redis-delivered telemetry patches are batched briefly and emitted as `telemetry.batch`.
6. On reconnect, the client automatically resubscribes with its latest selected drone IDs.

## Message types

### `fleet.snapshot`

Full drone list used for first paint and reconnect recovery.

### `telemetry.batch`

Array of incremental telemetry patches:

```ts
type DroneTelemetryPatch = {
  id: string;
  changes: Partial<{
    battery: number;
    speed: number;
    altitude: number;
    status: "online" | "offline";
    coordinates: { lat: number; lng: number };
    heading: number;
  }>;
  lastUpdated: string;
};
```

## Why batching exists

Even with 2-second ticks, several drones may update at nearly the same time. A short server-side batch window:

- reduces emit frequency
- amortizes websocket overhead
- helps the frontend process one array merge instead of many small event handlers

The batch window is intentionally small so the UI still feels live.

