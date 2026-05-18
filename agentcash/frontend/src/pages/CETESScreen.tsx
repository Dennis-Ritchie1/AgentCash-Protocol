import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24 },
  back: { background: "none", border: "none", color: "#7fff7f", fontSize: 20, cursor: "pointer", marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 4 },
  sub: { color: "#888", fontSize: 13, marginBottom: 24 },
  stat: { background: "#1a1a1a", borderRadius: 12, padding: 16, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "center" },
  statLabel: { color: "#888", fontSize: 12 },
  statVal: { fontSize: 18, fontWeight: 700, color: "#7fff7f" },
  card: { background: "#1a1a1a", borderRadius: 16, padding: 20, marginBottom: 16 },
  cardTitle: { fontWeight: 600, marginBottom: 12 },
  input: { width: "100%", background: "#111", border: "1px solid #333", color: "#fff", borderRadius: 8, padding: "10px 14px", fontSize: 14, marginBottom: 12 },
  btn: { width: "100%", background: "#7fff7f", color: "#000", border: "none", borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700 },
  note: { color: "#555", fontSize: 11, marginTop: 16, textAlign: "center" as const },
};

export default function CETESScreen() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [bought, setBought] = useState(false);

  return (
    <div style={s.wrap}>
      <button style={s.back} onClick={() => navigate(-1)}>←</button>
      <div style={s.title}>📊 CETES Tokenizados</div>
      <div style={s.sub}>Mexican government bonds on Stellar · via Etherfuse</div>

      <div style={s.stat}><span style={s.statLabel}>Current APY</span><span style={s.statVal}>~10.2%</span></div>
      <div style={s.stat}><span style={s.statLabel}>Your balance</span><span style={s.statVal}>$0.00 USDC</span></div>
      <div style={s.stat}><span style={s.statLabel}>Accrued yield</span><span style={s.statVal}>$0.00 USDC</span></div>

      <div style={s.card}>
        <div style={s.cardTitle}>Buy CETES</div>
        <input style={s.input} value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount in USDC" type="number" />
        {amount && <div style={{ color: "#888", fontSize: 12, marginBottom: 12 }}>≈ {(Number(amount) * 17.2).toFixed(0)} MXN · Yield: ${(Number(amount) * 0.102 / 12).toFixed(2)}/mo</div>}
        {bought ? (
          <div style={{ color: "#7fff7f", fontWeight: 700, textAlign: "center", padding: 14 }}>✓ Simulated on testnet!</div>
        ) : (
          <button style={s.btn} onClick={() => setBought(true)}>Buy CETES</button>
        )}
      </div>

      <div style={s.note}>Transactions simulated on Stellar testnet. Mainnet-ready architecture via Etherfuse.</div>
    </div>
  );
}
