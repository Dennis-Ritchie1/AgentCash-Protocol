import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24, textAlign: "center" },
  back: { background: "none", border: "none", color: "#7fff7f", fontSize: 20, cursor: "pointer", display: "block", marginBottom: 20, textAlign: "left" },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 4 },
  sub: { color: "#888", fontSize: 13, marginBottom: 32 },
  qrBox: { background: "#1a1a1a", border: "2px solid #7fff7f", borderRadius: 16, padding: 32, margin: "0 auto 24px", maxWidth: 280, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 },
  qrPlaceholder: { fontSize: 80 },
  qrId: { color: "#888", fontSize: 11, fontFamily: "monospace", wordBreak: "break-all" },
  instructions: { background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 24, textAlign: "left" },
  step: { display: "flex", gap: 10, marginBottom: 10, fontSize: 13 },
  num: { color: "#7fff7f", fontWeight: 700, minWidth: 20 },
  releaseBtn: { background: "#7fff7f", color: "#000", border: "none", borderRadius: 12, padding: "14px 32px", fontSize: 15, fontWeight: 700, width: "100%" },
  released: { background: "#0d1f0d", border: "1px solid #7fff7f", borderRadius: 12, padding: 20, color: "#7fff7f", fontWeight: 700, fontSize: 16 },
};

export default function QRReveal() {
  const { tradeId } = useParams();
  const navigate = useNavigate();
  const [released, setReleased] = useState(false);

  return (
    <div style={s.wrap}>
      <button style={s.back} onClick={() => navigate(-1)}>← Back</button>
      <div style={s.title}>Show this QR</div>
      <div style={s.sub}>Merchant scans → USDC released</div>

      <div style={s.qrBox}>
        <div style={s.qrPlaceholder} role="img" aria-label={`QR code to claim trade ${tradeId}`}>▦</div>
        <div style={s.qrId}>agentcash://claim?id={tradeId}&secret=demo</div>
      </div>

      <div style={s.instructions}>
        {[
          ["1", "Walk to the merchant"],
          ["2", "Show this QR code"],
          ["3", "Receive $500 MXN cash"],
          ["4", "Merchant scans → USDC released on Soroban"],
        ].map(([n, t]) => (
          <div key={n} style={s.step}><span style={s.num}>{n}.</span><span>{t}</span></div>
        ))}
      </div>

      {released ? (
        <div style={s.released} role="status" aria-live="polite">✓ USDC Released! Trade complete.</div>
      ) : (
        <button style={s.releaseBtn} onClick={() => setReleased(true)}>
          Confirm Cash Received
        </button>
      )}
    </div>
  );
}
