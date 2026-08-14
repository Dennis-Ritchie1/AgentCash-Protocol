import React from "react";
import { useParams } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24, textAlign: "center", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center" },
  logo: { fontSize: 20, fontWeight: 700, color: "#7fff7f", marginBottom: 8 },
  title: { fontSize: 16, color: "#aaa", marginBottom: 32 },
  qrBox: { background: "#1a1a1a", border: "3px solid #7fff7f", borderRadius: 20, padding: 40, margin: "0 auto 32px", maxWidth: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 },
  qrIcon: { fontSize: 100 },
  id: { color: "#888", fontSize: 11, fontFamily: "monospace", wordBreak: "break-all" },
  merchant: { background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 16, textAlign: "left" },
  mLabel: { color: "#888", fontSize: 11, marginBottom: 4 },
  mValue: { fontSize: 14, fontWeight: 600 },
  note: { color: "#666", fontSize: 11, lineHeight: 1.6 },
};

export default function ClaimQR() {
  const { id } = useParams();

  return (
    <div style={s.wrap}>
      <div style={s.logo}>🍄 AgentCash</div>
      <div style={s.title}>Show this QR to the merchant</div>

      <div style={s.qrBox}>
        <div style={s.qrIcon} role="img" aria-label={`QR code to claim trade ${id}`}>▦</div>
        <div style={s.id}>agentcash://claim?id={id}</div>
      </div>

      <div style={s.merchant}>
        <div style={s.mLabel}>Merchant</div>
        <div style={s.mValue}>Farmacia Guadalupe</div>
        <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>Orizaba 45, Roma Norte, CDMX</div>
      </div>

      <div style={s.merchant}>
        <div style={s.mLabel}>Amount</div>
        <div style={s.mValue}>$500 MXN</div>
        <div style={{ color: "#888", fontSize: 12, marginTop: 4 }}>≈ $28.50 USDC locked on Soroban</div>
      </div>

      <div style={s.note}>
        Merchant scans QR → USDC released automatically.<br />
        No app install required. Works from any interface.
      </div>
    </div>
  );
}
