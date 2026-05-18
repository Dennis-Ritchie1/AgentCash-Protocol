import React, { useState } from "react";

const API = "http://localhost:3000";

const s: Record<string, React.CSSProperties> = {
  wrap: { fontFamily: "monospace" },
  title: { color: "#7fff7f", fontSize: 16, marginBottom: 16 },
  btn: { background: "#1a3a1a", border: "1px solid #7fff7f", color: "#7fff7f", padding: "6px 16px", borderRadius: 4, fontSize: 13, marginRight: 8, marginBottom: 16 },
  card: { background: "#111", border: "1px solid #333", borderRadius: 6, padding: 14, marginBottom: 10 },
  tag: { display: "inline-block", background: "#1a3a1a", color: "#7fff7f", borderRadius: 3, padding: "2px 8px", fontSize: 11, marginRight: 6 },
  id: { color: "#888", fontSize: 11 },
  empty: { color: "#555", fontStyle: "italic" },
};

export default function BazaarFeed() {
  const [intents, setIntents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadFeed() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/v1/bazaar/feed`, { headers: { "x-payment": "demo" } });
      const data = await res.json();
      setIntents(data.intents ?? []);
    } catch { setIntents([]); }
    setLoading(false);
  }

  async function broadcastIntent() {
    await fetch(`${API}/api/v1/bazaar/intent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-payment": "demo" },
      body: JSON.stringify({ have_asset: "ETH", have_chain: "Ethereum", want_asset: "USDC", want_chain: "Stellar", amount: 1.0, agent: "dashboard-agent" }),
    });
    loadFeed();
  }

  return (
    <div style={s.wrap}>
      <div style={s.title}>🕸️ Agent Bazaar — Intent Feed</div>
      <button style={s.btn} onClick={loadFeed} disabled={loading}>📡 Load Feed</button>
      <button style={s.btn} onClick={broadcastIntent}>+ Broadcast Intent</button>
      {intents.length === 0 && <div style={s.empty}>No open intents. Broadcast one!</div>}
      {intents.map((intent) => (
        <div key={intent.id} style={s.card}>
          <span style={s.tag}>{intent.have_asset} → {intent.want_asset}</span>
          <span style={s.tag}>{intent.have_chain} → {intent.want_chain}</span>
          <span style={s.tag}>amount: {intent.amount}</span>
          <div style={s.id}>{intent.id} · {intent.created_at}</div>
        </div>
      ))}
    </div>
  );
}
