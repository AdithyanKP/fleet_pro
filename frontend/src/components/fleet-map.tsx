import L from "leaflet";
import { memo, useEffect, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import type { DroneTelemetry } from "../types";

const icon = new L.DivIcon({
  className: "custom-marker",
  html: `
    <div style="position:relative;display:flex;align-items:center;justify-content:center">
      <span style="position:absolute;width:18px;height:18px;border-radius:9999px;background:rgba(89,230,167,0.18);box-shadow:0 0 0 8px rgba(89,230,167,0.08)"></span>
      <span style="width:10px;height:10px;border-radius:9999px;background:#59e6a7;border:2px solid #08111c"></span>
    </div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

interface FleetMapProps {
  drones: DroneTelemetry[];
}

function AnimatedMarker({ drone }: { drone: DroneTelemetry }) {
  const [position, setPosition] = useState<[number, number]>([
    drone.coordinates.lat,
    drone.coordinates.lng,
  ]);
  const frameRef = useRef<number>();

  useEffect(() => {
    const startPosition = position;
    const targetPosition: [number, number] = [drone.coordinates.lat, drone.coordinates.lng];
    const startedAt = performance.now();
    const durationMs = 1200;

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / durationMs, 1);
      const eased = 1 - (1 - progress) * (1 - progress);
      setPosition([
        startPosition[0] + (targetPosition[0] - startPosition[0]) * eased,
        startPosition[1] + (targetPosition[1] - startPosition[1]) * eased,
      ]);

      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(tick);
      }
    };

    window.cancelAnimationFrame(frameRef.current ?? 0);
    frameRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameRef.current ?? 0);
    };
  }, [drone.coordinates.lat, drone.coordinates.lng]);

  return (
    <Marker key={drone.id} position={position} icon={icon}>
      <Popup>
        <strong>{drone.id}</strong>
        <br />
        {drone.status} | {drone.battery}% battery
      </Popup>
    </Marker>
  );
}

function FleetMapComponent({ drones }: FleetMapProps) {
  return (
    <div className="h-[55vh] overflow-hidden rounded-[28px] border border-white/8 bg-panel shadow-glow lg:h-[calc(100vh-14rem)]">
      <MapContainer center={[37.779, -122.419]} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution="OpenStreetMap"
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        {drones.map((drone) => (
          <AnimatedMarker key={drone.id} drone={drone} />
        ))}
      </MapContainer>
    </div>
  );
}

export const FleetMap = memo(FleetMapComponent);
