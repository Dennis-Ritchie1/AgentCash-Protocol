import React, { useState } from "react";

const API = "http://localhost:3000";
const DEMO_ADDRESS = "GBQINHLR3M7NZAPQY7EJ3TWOE22R57LMFDVEMOK3C3X7ZIBFWHVQQP3A";

const s: Record<string, React.CSSProperties> = {
  wrap: { fontFamily: "monospace" },
  title: { color: "#7fff7f", fontSize: 16, marginBottom: 16 },
  row: { display: "flex", gap: 8, marginBottom: 16 },
  input: { flex: 1, background: "#111", border: "1px solid #444", color: "#e0e0e0", padding: "6px 12px", borderRadius: 4, fontSize: 13 },
  btn: { background: "#1a3a1a", border: "1px solid #7fff7f", color: "#7fff7f", padding: "6px 16px", borderRadius: 4, fontSize: 13 },
  card: { background: "#111", border: "1px solid #333", borderRadius: 6, padding: 16 },
  badge: { fontSize: 24, marginBottom: 8 },
  field: { marginBottom: 6, fontSize: 13 },
  key: { color: "#888" },
  val: { color: "#e0e0e0", marginLeft: 8 },
  trusted: { color: "#7fff7f", fontWeight: 700 },
  err: { color: "#ff6666" },
};

export default function ReputationPanel() {
  const [address, setAddress] = useState(DEMO_ADDRESS);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function lookup() {
    setError("");
    setData(null);
    try {
      const res = await fetch(`${API}/api/v1/reputation/${address}`, { headers: { "x-payment": "demo" } });
      if (!res.ok) { setError("Merchant not found"); return; }
      setData(await res.json());
    } catch { setError("API unreachable"); }
  }

  return (
    <div style={s.wrap}>
      <div style={s.title}>🏅 Merchant Reputation</div>
      <div style={s.row}>
        <input style={s.input} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Stellar address" />
        <button style={s.btn} onClick={lookup}>Check</button>
      </div>
      {error && <div style={s.err}>{error}</div>}
      {data && (
        <div style={s.card}>
          <div style={s.badge}>{data.badge}</div>
          {[["Tier", data.tier], ["Completion Rate", `${(data.completion_rate * 100).toFixed(0)}%`],
            ["Total Trades", data.total_trades], ["NFT Soulbound", data.nft_soulbound ? "✓" : "✗"],
            ["On-chain", data.on_chain ? "✓" : "✗"]].map(([k, v]) => (
            <div key={String(k)} style={s.field}>
              <span style={s.key}>{k}:</span>
              <span style={s.val}>{String(v)}</span>
            </div>
          ))}
          <div style={s.trusted}>{data.trusted ? "✓ Trusted" : "⚠ Not trusted"}</div>
        </div>
      )}
    </div>
  );
}
