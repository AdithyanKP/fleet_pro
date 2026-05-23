# Realtime Architecture

This project models a focused telemetry pipeline rather than a full drone operations suite.

## Runtime topology

- `TelemetrySimulator` generates state changes every 2 seconds for each active drone.
- `DroneStore` holds the authoritative in-memory fleet snapshot used by the simulator.
- `RedisBus` publishes telemetry patches to a Redis Pub/Sub channel.
- `SocketGateway` subscribes to Redis events, batches short bursts, and emits websocket updates.
- The React frontend receives an initial fleet snapshot once, then applies incremental patches through Zustand.

## Why patches instead of full telemetry payloads

The simulator computes a field-level diff per drone and publishes only the changed fields:

- lower websocket bandwidth
- reduced JSON parsing cost
- smaller frontend reconciliation work
- cleaner scaling story when drone count grows

Each patch contains:

- `id`
- `changes`
- `lastUpdated`

The frontend merges those patches into an indexed store keyed by drone ID.

## Realtime rendering model

The frontend keeps drone state inside Zustand so websocket events do not force a global React context redraw.

- `fleet.snapshot` hydrates the initial indexed state
- `telemetry.batch` merges only affected drones
- card and map components are memoized
- map markers interpolate position changes over a short animation window
- the UI renders only subscribed drone IDs, mirroring active server subscriptions

This keeps the rendering path close to production practice for live operational dashboards.
