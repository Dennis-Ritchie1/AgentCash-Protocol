import React from "react";
import { useNavigate } from "react-router-dom";

const s: Record<string, React.CSSProperties> = {
  wrap: { padding: 24 },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 4 },
  sub: { color: "#888", fontSize: 13, marginBottom: 24 },
  card: { background: "#1a1a1a", borderRadius: 16, padding: 20, marginBottom: 14, cursor: "pointer", border: "1px solid #333" },
  icon: { fontSize: 32, marginBottom: 10 },
  name: { fontSize: 16, fontWeight: 700, marginBottom: 4 },
  desc: { color: "#888", fontSize: 13, marginBottom: 12, lineHeight: 1.5 },
  tag: { display: "inline-block", background: "#0d1f0d", border: "1px solid #7fff7f", color: "#7fff7f", borderRadius: 4, padding: "2px 8px", fontSize: 11, marginRight: 6 },
  tagGray: { display: "inline-block", background: "#1a1a1a", border: "1px solid #444", color: "#888", borderRadius: 4, padding: "2px 8px", fontSize: 11, marginRight: 6 },
};

const PRODUCTS = [
  { icon: "📊", name: "CETES Tokenizados", desc: "Invest in Mexican government bonds on Stellar. ~10% APY. No broker, no bank account.", tags: ["~10% APY", "Etherfuse", "Testnet"], path: "/cetes" },
  { icon: "🏦", name: "Blend DeFi", desc: "Borrow USDC against XLM collateral or earn yield by supplying crypto.", tags: ["70% LTV", "Blend Protocol", "Testnet"], path: "/blend" },
  { icon: "🔗", name: "Bank On-Ramp", desc: "Connect a Mexican bank account to transfer MXN ↔ USDC via SPEI.", tags: ["SPEI", "Etherfuse", "Mainnet soon"], path: "/" },
];

export default function Explore() {
  const navigate = useNavigate();
  return (
    <div style={s.wrap}>
      <div style={s.title}>Explore</div>
      <div style={s.sub}>DeFi products powered by Stellar</div>
      {PRODUCTS.map((p) => (
        <div key={p.name} style={s.card} onClick={() => navigate(p.path)} role="button" tabIndex={0}>
          <div style={s.icon}>{p.icon}</div>
          <div style={s.name}>{p.name}</div>
          <div style={s.desc}>{p.desc}</div>
          {p.tags.map((t) => <span key={t} style={s.tag}>{t}</span>)}
        </div>
      ))}
    </div>
  );
}
