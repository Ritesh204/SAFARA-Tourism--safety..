// src/components/RiskZoneMap.tsx
// Interactive Leaflet map rendering Safe / Caution / Unsafe zones from curated past-data
// Color coding: 🟢 green = Safe, 🟡 amber = Caution, 🔴 red = Unsafe
// Data sources: authority socket zones + static historical/social data

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import io from "socket.io-client";

// ─── Historical / Social-report risk zone data ────────────────────────────────
// In production these come from the authority socket + DB.
// Curated seed data covers all major Indian tourist destinations.
const STATIC_RISK_ZONES = [
  // GOA
  { id: "gz1", name: "Baga Beach Night", lat: 15.5530, lng: 73.7524, radius: 800,  risk: "caution",  category: "Crime",          severity: 4, source: "Social reports + Police data" },
  { id: "gz2", name: "Marine Drive Flooding", lat: 15.4804, lng: 73.8278, radius: 1200, risk: "unsafe", category: "Natural Disaster", severity: 8, source: "IMD Historical data" },
  { id: "gz3", name: "Calangute Main Beach", lat: 15.5443, lng: 73.7528, radius: 600,  risk: "safe",    category: "Tourism",         severity: 1, source: "Tourist reviews" },
  // MUMBAI
  { id: "mz1", name: "Dharavi Area",         lat: 19.0412, lng: 72.8527, radius: 1500, risk: "caution", category: "Crime",          severity: 5, source: "Police records 2023-24" },
  { id: "mz2", name: "Marine Drive Promenade",lat:18.9322, lng: 72.8236, radius: 1000, risk: "safe",    category: "Tourism",        severity: 1, source: "Tourist reviews" },
  { id: "mz3", name: "Kurla Station Area",    lat: 19.0728, lng: 72.8826, radius: 900,  risk: "caution", category: "Crime",         severity: 6, source: "Social media + Police" },
  { id: "mz4", name: "Coastal Flood Zone",    lat: 18.8957, lng: 72.8116, radius: 2000, risk: "unsafe", category: "Natural Disaster",severity: 9, source: "NDMA flood maps" },
  // DELHI
  { id: "dz1", name: "Paharganj Night Market", lat: 28.6434, lng: 77.2113, radius: 700,  risk: "caution", category: "Crime",          severity: 5, source: "Tourist reports" },
  { id: "dz2", name: "India Gate",             lat: 28.6129, lng: 77.2295, radius: 800,  risk: "safe",    category: "Tourism",         severity: 1, source: "Verified safe zone" },
  { id: "dz3", name: "Chandni Chowk Evening",  lat: 28.6506, lng: 77.2303, radius: 600,  risk: "caution", category: "Crowd/Traffic",  severity: 4, source: "Historical crowd data" },
  // RAJASTHAN
  { id: "rz1", name: "Jaipur Old City Night",  lat: 26.9239, lng: 75.8267, radius: 1200, risk: "caution", category: "Crime",          severity: 4, source: "Police data" },
  { id: "rz2", name: "Amber Fort Route",       lat: 26.9855, lng: 75.8513, radius: 500,  risk: "safe",    category: "Tourism",         severity: 1, source: "Verified safe" },
  { id: "rz3", name: "Desert Safari Zone",     lat: 26.9157, lng: 70.9083, radius: 3000, risk: "caution", category: "Natural Hazard", severity: 6, source: "Tourism dept" },
  // HIMACHAL
  { id: "hz1", name: "Rohtang Pass",           lat: 32.3700, lng: 77.2500, radius: 2500, risk: "unsafe", category: "Natural Disaster", severity: 8, source: "IMD + BRO avalanche data" },
  { id: "hz2", name: "Manali Mall Road",        lat: 32.2432, lng: 77.1892, radius: 500,  risk: "safe",   category: "Tourism",          severity: 2, source: "Verified safe" },
  // KERALA
  { id: "kz1", name: "Wayanad Forest",          lat: 11.6085, lng: 76.0820, radius: 4000, risk: "caution", category: "Wildlife",        severity: 5, source: "Forest dept alerts" },
  { id: "kz2", name: "Fort Kochi Beach",        lat: 9.9658,  lng: 76.2421, radius: 600,  risk: "safe",   category: "Tourism",          severity: 1, source: "Tourist reviews" },
];

const RISK_CONFIG: Record<string, { color: string; fillColor: string; fillOpacity: number; badge: string }> = {
  safe:    { color: "#16a34a", fillColor: "#22c55e", fillOpacity: 0.18, badge: "🟢 Safe" },
  caution: { color: "#d97706", fillColor: "#f59e0b", fillOpacity: 0.22, badge: "🟡 Caution" },
  unsafe:  { color: "#dc2626", fillColor: "#ef4444", fillOpacity: 0.27, badge: "🔴 Unsafe" },
};

interface RiskZoneMapProps {
  filterRisk?: "all" | "safe" | "caution" | "unsafe";
  filterCategory?: string;
}

type RiskZone = typeof STATIC_RISK_ZONES[0] & { source?: string; lat: number; lng: number };

export default function RiskZoneMap({ filterRisk = "all", filterCategory = "all" }: RiskZoneMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const circleRefs = useRef<L.Circle[]>([]);
  const meMarkerRef = useRef<L.Marker | null>(null);
  const [activeZone, setActiveZone] = useState<RiskZone | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Init map centered on India
    const map = L.map(containerRef.current, { zoomControl: true }).setView([22.5937, 78.9629], 5);
    mapRef.current = map;

    // IPStack for precise center
    fetch("https://api.ipstack.com/check?access_key=e052dd18b5f2f10293e52ce8145c9652")
      .then(r => r.json())
      .then(d => {
        if (d?.latitude && d?.longitude) map.setView([d.latitude, d.longitude], 10);
      }).catch(() => {});

    // Tile layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    // GPS dot for "you are here"
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(pos => {
        const { latitude, longitude } = pos.coords;
        const youIcon = L.divIcon({
          className: "",
          html: `<div style="width:14px;height:14px;background:#3b82f6;border:2px solid white;border-radius:50%;box-shadow:0 0 0 4px rgba(59,130,246,0.3)"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
        meMarkerRef.current = L.marker([latitude, longitude], { icon: youIcon })
          .addTo(map)
          .bindPopup("<b>📍 You are here</b>");
        map.setView([latitude, longitude], 12);
      }, () => {});
    }

    // Listen for live zone updates from authority socket
    const socket = io("http://localhost:3000", { transports: ["websocket"], reconnection: true });
    socket.on("zone-update", (z: any) => {
      if (!map) return;
      const risk = (z.risk || "safe").toLowerCase();
      const cfg = RISK_CONFIG[risk] || RISK_CONFIG.safe;
      if (z.type === "circle" && z.coords) {
        const ll: [number, number] = [z.coords.lat ?? z.coords[0], z.coords.lng ?? z.coords[1]];
        L.circle(ll, {
          radius: z.radius || 500,
          color: cfg.color,
          fillColor: cfg.fillColor,
          fillOpacity: cfg.fillOpacity,
          weight: 2,
        }).addTo(map).bindPopup(`<b>${z.name}</b><br>Risk: ${cfg.badge}`);
      }
    });

    return () => {
      socket.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Re-draw static zones when filters change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove old circles
    circleRefs.current.forEach(c => c.remove());
    circleRefs.current = [];

    const filtered = STATIC_RISK_ZONES.filter(z => {
      if (filterRisk !== "all" && z.risk !== filterRisk) return false;
      if (filterCategory !== "all" && z.category !== filterCategory) return false;
      return true;
    });

    filtered.forEach(zone => {
      const cfg = RISK_CONFIG[zone.risk] || RISK_CONFIG.safe;
      const circle = L.circle([zone.lat, zone.lng], {
        radius: zone.radius,
        color: cfg.color,
        fillColor: cfg.fillColor,
        fillOpacity: cfg.fillOpacity,
        weight: 2,
      }).addTo(map);

      circle.bindPopup(`
        <div style="min-width:200px;font-family:system-ui,sans-serif">
          <div style="font-weight:700;font-size:14px;margin-bottom:6px">${zone.name}</div>
          <div style="font-size:12px;line-height:1.6;color:#374151">
            ${cfg.badge}<br/>
            <b>Category:</b> ${zone.category}<br/>
            <b>Severity:</b> ${zone.severity}/10<br/>
            <b>Data Source:</b> ${zone.source}<br/>
          </div>
          ${zone.risk === "unsafe" ? `<div style="margin-top:8px;padding:6px 10px;background:#fee2e2;border-radius:6px;font-size:11px;font-weight:600;color:#dc2626">⚠️ Avoid this area — High Risk</div>` : ""}
          ${zone.risk === "caution" ? `<div style="margin-top:8px;padding:6px 10px;background:#fef9c3;border-radius:6px;font-size:11px;font-weight:600;color:#92400e">⚡ Exercise caution in this area</div>` : ""}
        </div>
      `);

      circle.on("click", () => setActiveZone(zone as RiskZone));
      circleRefs.current.push(circle);
    });
  }, [filterRisk, filterCategory]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      {activeZone && (
        <div className="absolute bottom-4 left-4 right-4 bg-white rounded-xl shadow-lg p-4 z-[1000] border border-slate-200 max-w-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-bold text-slate-800 text-sm">{activeZone.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{activeZone.category} · {activeZone.source}</p>
            </div>
            <span className={`px-2 py-1 rounded-full text-xs font-bold shrink-0 ${
              activeZone.risk === "safe" ? "bg-green-100 text-green-700" :
              activeZone.risk === "caution" ? "bg-amber-100 text-amber-700" :
              "bg-red-100 text-red-700"
            }`}>{RISK_CONFIG[activeZone.risk]?.badge}</span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 bg-slate-100 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${activeZone.risk === "safe" ? "bg-green-500" : activeZone.risk === "caution" ? "bg-amber-500" : "bg-red-500"}`}
                style={{ width: `${activeZone.severity * 10}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-600">{activeZone.severity}/10</span>
          </div>
          <button 
            onClick={() => setActiveZone(null)}
            className="mt-3 text-xs text-slate-400 hover:text-slate-600 font-medium"
          >Close ✕</button>
        </div>
      )}
    </div>
  );
}
