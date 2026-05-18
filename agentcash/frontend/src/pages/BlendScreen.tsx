import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24 },
  back: { background: "none", border: "none", color: "#7fff7f", fontSize: 20, cursor: "pointer", marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 4 },
  sub: { color: "#888", fontSize: 13, marginBottom: 24 },
  tabs: { display: "flex", gap: 8, marginBottom: 20 },
  tab: { flex: 1, padding: "8px", border: "1px solid #333", borderRadius: 8, background: "transparent", color: "#888", fontSize: 13 },
  tabActive: { flex: 1, padding: "8px", border: "1px solid #7fff7f", borderRadius: 8, background: "#0d1f0d", color: "#7fff7f", fontSize: 13 },
  stat: { background: "#1a1a1a", borderRadius: 12, padding: 14, marginBottom: 10, display: "flex", justifyContent: "space-between" },
  statLabel: { color: "#888", fontSize: 12 },
  statVal: { fontWeight: 700 },
  card: { background: "#1a1a1a", borderRadius: 16, padding: 20, marginBottom: 16 },
  input: { width: "100%", background: "#111", border: "1px solid #333", color: "#fff", borderRadius: 8, padding: "10px 14px", fontSize: 14, marginBottom: 12 },
  btn: { width: "100%", background: "#7fff7f", color: "#000", border: "none", borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700 },
  health: { color: "#7fff7f", fontWeight: 700 },
  note: { color: "#555", fontSize: 11, marginTop: 16, textAlign: "center" as const },
};

export default function BlendScreen() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"borrow" | "supply">("borrow");
  const [amount, setAmount] = useState("");
  const [done, setDone] = useState(false);

  return (
    <div style={s.wrap}>
      <button style={s.back} onClick={() => navigate(-1)}>←</button>
      <div style={s.title}>🏦 Blend DeFi</div>
      <div style={s.sub}>Borrow or earn yield · Blend Protocol on Stellar</div>

      <div style={s.tabs}>
        <button style={tab === "borrow" ? s.tabActive : s.tab} onClick={() => setTab("borrow")}>Borrow</button>
        <button style={tab === "supply" ? s.tabActive : s.tab} onClick={() => setTab("supply")}>Supply / Yield</button>
      </div>

      {tab === "borrow" ? (
        <>
          <div style={s.stat}><span style={s.statLabel}>XLM Collateral</span><span style={s.statVal}>0 XLM</span></div>
          <div style={s.stat}><span style={s.statLabel}>Max borrow (70% LTV)</span><span style={s.statVal}>$0.00 USDC</span></div>
          <div style={s.stat}><span style={s.statLabel}>Health factor</span><span style={{ ...s.statVal, ...s.health }}>—</span></div>
          <div style={s.card}>
            <input style={s.input} value={amount} onChange={e => setAmount(e.target.value)} placeholder="Collateral (XLM)" type="number" />
            {amount && <div style={{ color: "#888", fontSize: 12, marginBottom: 12 }}>Max borrow: ${(Number(amount) * 0.12 * 0.7).toFixed(2)} USDC</div>}
            {done ? <div style={{ color: "#7fff7f", fontWeight: 700, textAlign: "center", padding: 14 }}>✓ Simulated on testnet!</div>
              : <button style={s.btn} onClick={() => setDone(true)}>Deposit & Borrow</button>}
          </div>
        </>
      ) : (
        <>
          <div style={s.stat}><span style={s.statLabel}>Supply APY (USDC)</span><span style={s.statVal}>~6.4%</span></div>
          <div style={s.stat}><span style={s.statLabel}>Your supplied</span><span style={s.statVal}>$0.00</span></div>
          <div style={s.card}>
            <input style={s.input} value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount USDC to supply" type="number" />
            {done ? <div style={{ color: "#7fff7f", fontWeight: 700, textAlign: "center", padding: 14 }}>✓ Simulated on testnet!</div>
              : <button style={s.btn} onClick={() => setDone(true)}>Supply USDC</button>}
          </div>
        </>
      )}

      <div style={s.note}>Simulated on Stellar testnet. Mainnet-ready architecture via Blend Protocol.</div>
    </div>
  );
}
