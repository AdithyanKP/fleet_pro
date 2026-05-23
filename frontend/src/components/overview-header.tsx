import { StatusPill } from "./status-pill";

interface OverviewHeaderProps {
  total: number;
  online: number;
  connectionState: "connecting" | "connected" | "reconnecting";
}

export function OverviewHeader({ total, online, connectionState }: OverviewHeaderProps) {
  const connectionTone =
    connectionState === "connected"
      ? "green"
      : connectionState === "reconnecting"
        ? "amber"
        : "blue";

  return (
    <header className="rounded-[28px] border border-white/8 bg-panel/90 p-6 shadow-glow backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-ocean">Realtime Telemetry Control</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-white lg:text-5xl">
            Drone Fleet Monitoring Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Map-first operational monitoring focused on websocket delivery, Redis pub/sub fanout, and efficient frontend rendering under continuous telemetry load.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <StatusPill label={`${online}/${total} online`} tone="green" />
          <StatusPill label={connectionState} tone={connectionTone} />
        </div>
      </div>
    </header>
  );
}

