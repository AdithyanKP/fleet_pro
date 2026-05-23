# Scaling Notes

## How Redis Pub/Sub helps

Redis Pub/Sub decouples telemetry production from websocket delivery.

- telemetry generators publish events once
- any websocket node can subscribe
- horizontal scaling does not require direct coupling between simulators and socket servers

This means one service can focus on ingest or simulation while another handles fanout and connection pressure.

## Multi-websocket-node scaling model

To scale beyond one backend process:

1. run multiple websocket server instances behind a load balancer
2. connect every instance to the same Redis channel
3. let each instance fan out only to the clients connected to it
4. keep client subscriptions local in each node, while telemetry events remain shared through Redis

In a larger deployment, add:

- Redis adapter support for socket room synchronization
- sticky sessions if transport fallback is enabled
- backpressure monitoring for slow websocket consumers
- optional durable queueing for telemetry replay or audit history

## Frontend rendering optimizations

The dashboard is intentionally designed around high-frequency update hygiene:

- Zustand stores indexed drone entities for targeted merges
- incremental patches replace only changed drone records
- memoized cards and map layers avoid unnecessary redraws
- the UI subscribes only to selected drones to constrain the live working set
- reconnect logic restores the subscription set after network interruptions

## Production extension points

If this were taken further, likely next additions would be:

- dedicated ingestion workers for real device streams
- PostgreSQL or TimescaleDB for telemetry history and playback
- anomaly detection workers for battery, drift, or geofence events
- metrics around socket lag, publish latency, and dropped client sessions
