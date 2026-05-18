import React, { useEffect, useState } from "react";

const API = "http://localhost:3000";

const s: Record<string, React.CSSProperties> = {
  wrap: { fontFamily: "monospace" },
  title: { color: "#7fff7f", fontSize: 16, marginBottom: 16 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", color: "#888", fontSize: 12, padding: "6px 10px", borderBottom: "1px solid #333" },
  td: { padding: "8px 10px", borderBottom: "1px solid #1a1a1a", fontSize: 13 },
  price: { color: "#ffaa00" },
  endpoint: { color: "#7fb3ff", fontFamily: "monospace" },
  why: { color: "#888", fontSize: 11 },
};

export default function ServiceCatalog() {
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    fetch(`${API}/api/v1/services`)
      .then((r) => r.json())
      .then((d) => setServices(d.services ?? []))
      .catch(() => {});
  }, []);

  return (
    <div style={s.wrap}>
      <div style={s.title}>📋 Service Catalog (x402)</div>
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>Service</th>
            <th style={s.th}>Endpoint</th>
            <th style={s.th}>Price</th>
            <th style={s.th}>Why pay?</th>
          </tr>
        </thead>
        <tbody>
          {services.map((svc) => (
            <tr key={svc.endpoint}>
              <td style={s.td}>{svc.name}</td>
              <td style={{ ...s.td, ...s.endpoint }}>{svc.endpoint}</td>
              <td style={{ ...s.td, ...s.price }}>{svc.price}</td>
              <td style={{ ...s.td, ...s.why }}>{svc.why_pay}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
