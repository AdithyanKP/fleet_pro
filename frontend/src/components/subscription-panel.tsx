import type { DroneTelemetry } from "../types";

interface SubscriptionPanelProps {
  drones: DroneTelemetry[];
  selectedDroneIds: string[];
  onToggle: (droneId: string) => void;
}

export function SubscriptionPanel({
  drones,
  selectedDroneIds,
  onToggle,
}: SubscriptionPanelProps) {
  return (
    <section className="rounded-[28px] border border-white/8 bg-panel/90 p-5 shadow-glow">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Active Subscriptions</p>
          <h2 className="mt-2 text-lg font-semibold text-white">Selective realtime streams</h2>
        </div>
        <p className="text-sm text-slate-400">{selectedDroneIds.length} tracked</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
        {drones.map((drone) => {
          const active = selectedDroneIds.includes(drone.id);
          return (
            <button
              key={drone.id}
              type="button"
              onClick={() => onToggle(drone.id)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                active
                  ? "border-accent/40 bg-accent/10 text-white"
                  : "border-white/8 bg-slate-950/30 text-slate-400 hover:border-white/20"
              }`}
            >
              <span>
                <span className="block text-xs uppercase tracking-[0.18em]">{drone.id}</span>
                <span className="mt-1 block text-sm font-medium">{drone.name}</span>
              </span>
              <span className={`h-2.5 w-2.5 rounded-full ${active ? "bg-accent" : "bg-slate-600"}`} />
            </button>
          );
        })}
      </div>
    </section>
  );
}

