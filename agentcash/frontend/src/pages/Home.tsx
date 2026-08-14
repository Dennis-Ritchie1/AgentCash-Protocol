import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24 },
  header: { marginBottom: 32 },
  logo: { fontSize: 28, fontWeight: 700, color: "#7fff7f" },
  sub: { color: "#888", fontSize: 13, marginTop: 4 },
  balance: { background: "#1a1a1a", borderRadius: 16, padding: 24, marginBottom: 24, textAlign: "center" },
  balLabel: { color: "#888", fontSize: 12 },
  balAmount: { fontSize: 40, fontWeight: 700, color: "#fff", margin: "8px 0" },
  balSub: { color: "#888", fontSize: 12 },
  actions: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 },
  btn: { background: "#1a2a1a", border: "1px solid #7fff7f", borderRadius: 12, padding: "16px 12px", textAlign: "center", cursor: "pointer" },
  btnIcon: { fontSize: 24, display: "block", marginBottom: 6 },
  btnLabel: { color: "#7fff7f", fontSize: 13, fontWeight: 600 },
  section: { marginBottom: 20 },
  sectionTitle: { color: "#888", fontSize: 12, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 },
  txItem: { background: "#1a1a1a", borderRadius: 8, padding: 12, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" },
  txLabel: { fontSize: 13 },
  txAmount: { fontSize: 13, color: "#7fff7f", fontWeight: 600 },
};

const RECENT_TX = [
  { label: "Cash out — Farmacia Guadalupe", amount: "-$28.50 USDC", time: "2h ago" },
  { label: "Received from agent", amount: "+$50.00 USDC", time: "1d ago" },
  { label: "CETES yield", amount: "+$0.82 USDC", time: "3d ago" },
];

function onActivateKey(handler: () => void) {
  return (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handler();
    }
  };
}

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <div style={s.logo}>🍄 AgentCash</div>
        <div style={s.sub}>Physical cash, anywhere in Mexico</div>
      </div>

      <div style={s.balance}>
        <div style={s.balLabel}>Available balance</div>
        <div style={s.balAmount}>$142.50</div>
        <div style={s.balSub}>USDC · Stellar Testnet</div>
      </div>

      <div style={s.actions}>
        <div style={s.btn} onClick={() => navigate("/map")} onKeyDown={onActivateKey(() => navigate("/map"))} role="button" tabIndex={0} aria-label="Cash Out">
          <span style={s.btnIcon} aria-hidden="true">💵</span>
          <span style={s.btnLabel}>Cash Out</span>
        </div>
        <div style={s.btn} role="button" tabIndex={0} aria-label="Deposit">
          <span style={s.btnIcon} aria-hidden="true">📥</span>
          <span style={s.btnLabel}>Deposit</span>
        </div>
        <div style={s.btn} onClick={() => navigate("/cetes")} onKeyDown={onActivateKey(() => navigate("/cetes"))} role="button" tabIndex={0} aria-label="CETES">
          <span style={s.btnIcon} aria-hidden="true">📊</span>
          <span style={s.btnLabel}>CETES</span>
        </div>
        <div style={s.btn} onClick={() => navigate("/blend")} onKeyDown={onActivateKey(() => navigate("/blend"))} role="button" tabIndex={0} aria-label="Blend DeFi">
          <span style={s.btnIcon} aria-hidden="true">🏦</span>
          <span style={s.btnLabel}>Blend DeFi</span>
        </div>
      </div>

      <div style={s.section}>
        <div style={s.sectionTitle}>Recent Activity</div>
        {RECENT_TX.map((tx, i) => (
          <div key={i} style={s.txItem}>
            <div>
              <div style={s.txLabel}>{tx.label}</div>
              <div style={{ color: "#666", fontSize: 11 }}>{tx.time}</div>
            </div>
            <div style={s.txAmount}>{tx.amount}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
