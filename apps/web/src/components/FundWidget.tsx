import React, { useEffect, useState } from "react";

const API = "http://localhost:3000";

const s: Record<string, React.CSSProperties> = {
  wrap: { fontFamily: "monospace" },
  title: { color: "#7fff7f", fontSize: 16, marginBottom: 16 },
  stat: { background: "#111", border: "1px solid #333", borderRadius: 6, padding: 16, marginBottom: 12 },
  num: { fontSize: 32, color: "#7fff7f", fontWeight: 700 },
  label: { color: "#888", fontSize: 12, marginTop: 4 },
  btn: { background: "#1a3a1a", border: "1px solid #7fff7f", color: "#7fff7f", padding: "10px 24px", borderRadius: 4, fontSize: 14, marginTop: 8 },
  tx: { marginTop: 12, color: "#888", fontSize: 12, wordBreak: "break-all" },
};

export default function FundWidget() {
  const [stats, setStats] = useState({ total_funded_usdc: 0, fund_count: 0 });
  const [lastTx, setLastTx] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadStats() {
    try {
      const res = await fetch(`${API}/api/v1/fund/stats`);
      setStats(await res.json());
    } catch {}
  }

  useEffect(() => { loadStats(); }, []);

  async function fund() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/v1/fund`, {
        method: "POST",
        headers: { "x-payment": "demo" },
      });
      const data = await res.json();
      setLastTx(data.tx_hash ?? "");
      await loadStats();
    } catch {}
    setLoading(false);
  }

  return (
    <div style={s.wrap}>
      <div style={s.title}>💰 Fund AgentCash — Meta Demo</div>
      <div style={s.stat}>
        <div style={s.num}>${stats.total_funded_usdc.toFixed(2)}</div>
        <div style={s.label}>Total funded via x402</div>
      </div>
      <div style={s.stat}>
        <div style={s.num}>{stats.fund_count}</div>
        <div style={s.label}>Fund transactions</div>
      </div>
      <button style={s.btn} onClick={fund} disabled={loading}>
        {loading ? "Sending..." : "⚡ Fund $0.10 USDC"}
      </button>
      {lastTx && <div style={s.tx}>Last tx: {lastTx}</div>}
    </div>
  );
}
