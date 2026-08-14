import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import Skeleton from "../components/Skeleton";

const MERCHANTS = [
  { id: "m1", name: "Farmacia Guadalupe", address: "Orizaba 45, Roma Norte", distance: "0.3 km", rate: 17.2, tier: "Maestro 🍄", available: true, trades: 312 },
  { id: "m2", name: "Tienda Don Memo", address: "Sonora 12, Condesa", distance: "0.8 km", rate: 17.0, tier: "Raiz 🌿", available: true, trades: 87 },
  { id: "m3", name: "Papelería El Sol", address: "Álvaro Obregón 88, Roma Sur", distance: "1.2 km", rate: 16.8, tier: "Semilla 🌱", available: false, trades: 23 },
  { id: "m4", name: "Taquería Los Compadres", address: "Insurgentes Sur 200", distance: "1.9 km", rate: 17.1, tier: "Raiz 🌿", available: true, trades: 145 },
];

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 20 },
  title: { fontSize: 18, fontWeight: 700, marginBottom: 4 },
  sub: { color: "#888", fontSize: 12, marginBottom: 16 },
  mapPlaceholder: { background: "#1a1a1a", borderRadius: 12, height: 160, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, color: "#555", fontSize: 13 },
  card: { background: "#1a1a1a", borderRadius: 12, padding: 14, marginBottom: 10 },
  cardHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 },
  name: { fontWeight: 600, fontSize: 14 },
  tier: { fontSize: 11, color: "#aaa" },
  addr: { color: "#888", fontSize: 12, marginBottom: 8 },
  row: { display: "flex", gap: 8, alignItems: "center" },
  badge: { background: "#0d1f0d", border: "1px solid #7fff7f", color: "#7fff7f", borderRadius: 4, padding: "2px 8px", fontSize: 11 },
  unavail: { background: "#1f0d0d", border: "1px solid #ff6666", color: "#ff6666", borderRadius: 4, padding: "2px 8px", fontSize: 11 },
  btn: { marginLeft: "auto", background: "#7fff7f", color: "#000", border: "none", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 700 },
};

export default function ExploreMap() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("500");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div style={s.wrap}>
      <div style={s.title}>Find Cash Nearby</div>
      <div style={s.sub}>Roma Norte, CDMX · {MERCHANTS.filter(m => m.available).length} available</div>

      <div style={s.mapPlaceholder}>🗺️ Map — Roma Norte, CDMX</div>

      <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
        <input
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="Amount MXN"
          style={{ flex: 1, background: "#1a1a1a", border: "1px solid #333", color: "#fff", borderRadius: 8, padding: "8px 12px", fontSize: 14 }}
        />
        <span style={{ alignSelf: "center", color: "#888", fontSize: 12 }}>MXN</span>
      </div>

      {loading && (
        <>
          <div style={{ ...s.card, display: "flex", flexDirection: "column", gap: 8 }}>
            <Skeleton height={16} width="60%" />
            <Skeleton height={12} width="40%" />
          </div>
          <div style={{ ...s.card, display: "flex", flexDirection: "column", gap: 8 }}>
            <Skeleton height={16} width="60%" />
            <Skeleton height={12} width="40%" />
          </div>
        </>
      )}

      {!loading && MERCHANTS.length === 0 && (
        <EmptyState
          icon="🔍"
          title="No cash providers nearby"
          hint="Try a different neighborhood or check back soon."
        />
      )}

      {!loading && MERCHANTS.map(m => (
        <div key={m.id} style={s.card}>
          <div style={s.cardHeader}>
            <div>
              <div style={s.name}>{m.name}</div>
              <div style={s.tier}>{m.tier} · {m.trades} trades</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#7fff7f" }}>{m.rate} MXN/USDC</div>
              <div style={{ fontSize: 11, color: "#888" }}>{m.distance}</div>
            </div>
          </div>
          <div style={s.addr}>{m.address}</div>
          <div style={s.row}>
            <span style={m.available ? s.badge : s.unavail}>{m.available ? "Available" : "Offline"}</span>
            {m.available && (
              <button style={s.btn} onClick={() => navigate(`/chat/${m.id}`)}>Request →</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
