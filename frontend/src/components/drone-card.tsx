import { memo } from "react";
import type { DroneTelemetry } from "../types";
import { StatusPill } from "./status-pill";

interface DroneCardProps {
  drone: DroneTelemetry;
}

function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(timestamp));
}

function DroneCardComponent({ drone }: DroneCardProps) {
  return (
    <article className="rounded-2xl border border-white/8 bg-panelAlt/90 p-4 shadow-glow backdrop-blur">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{drone.id}</p>
          <h3 className="mt-1 text-lg font-semibold text-white">{drone.name}</h3>
        </div>
        <StatusPill label={drone.status} tone={drone.status === "online" ? "green" : "red"} />
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm text-ink">
        <Metric label="Battery" value={`${drone.battery}%`} />
        <Metric label="Speed" value={`${drone.speed} m/s`} />
        <Metric label="Altitude" value={`${drone.altitude} m`} />
        <Metric label="Heading" value={`${drone.heading}°`} />
        <Metric label="Latitude" value={drone.coordinates.lat.toFixed(4)} />
        <Metric label="Longitude" value={drone.coordinates.lng.toFixed(4)} />
      </div>

      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-slate-500">
        Last update {formatTime(drone.lastUpdated)}
      </p>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3">
      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-base font-medium text-white">{value}</p>
    </div>
  );
}

export const DroneCard = memo(DroneCardComponent);

