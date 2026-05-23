import { useEffect, useMemo } from "react";
import { DroneCard } from "./components/drone-card";
import { FleetMap } from "./components/fleet-map";
import { OverviewHeader } from "./components/overview-header";
import { SubscriptionPanel } from "./components/subscription-panel";
import { connectFleetSocket, updateServerSubscription } from "./lib/socket";
import { useFleetStore } from "./store/fleet-store";

function App() {
  const dronesById = useFleetStore((state) => state.drones);
  const orderedIds = useFleetStore((state) => state.orderedIds);
  const selectedDroneIds = useFleetStore((state) => state.selectedDroneIds);
  const setSelection = useFleetStore((state) => state.setSelection);
  const connectionState = useFleetStore((state) => state.connectionState);

  const drones = useMemo(
    () => orderedIds.map((id) => dronesById[id]).filter(Boolean),
    [dronesById, orderedIds],
  );

  useEffect(() => {
    connectFleetSocket();
  }, []);

  const online = drones.filter((drone) => drone.status === "online").length;

  const toggleSelection = (droneId: string) => {
    const nextSelection = selectedDroneIds.includes(droneId)
      ? selectedDroneIds.filter((id) => id !== droneId)
      : [...selectedDroneIds, droneId];

    setSelection(nextSelection);
    updateServerSubscription(nextSelection);
  };

  const subscribedDrones = useMemo(
    () => drones.filter((drone) => selectedDroneIds.includes(drone.id)),
    [drones, selectedDroneIds],
  );

  return (
    <main className="min-h-screen bg-grid bg-[size:28px_28px] px-4 py-6 text-ink lg:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
        <OverviewHeader total={drones.length} online={online} connectionState={connectionState} />

        <section className="grid gap-6 xl:grid-cols-[1.45fr_0.55fr]">
          <FleetMap drones={subscribedDrones} />
          <SubscriptionPanel
            drones={drones}
            selectedDroneIds={selectedDroneIds}
            onToggle={toggleSelection}
          />
        </section>

        <section className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {subscribedDrones.map((drone) => (
            <DroneCard key={drone.id} drone={drone} />
          ))}
        </section>
      </div>
    </main>
  );
}

export default App;
