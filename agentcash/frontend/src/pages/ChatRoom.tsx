import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";

const s: Record<string, React.CSSProperties> = {
  wrap: { display: "flex", flexDirection: "column", height: "calc(100vh - 70px)" },
  header: { background: "#1a1a1a", padding: "14px 20px", borderBottom: "1px solid #333", display: "flex", alignItems: "center", gap: 12 },
  back: { background: "none", border: "none", color: "#7fff7f", fontSize: 20, cursor: "pointer" },
  title: { fontWeight: 600, fontSize: 15 },
  sub: { color: "#888", fontSize: 11 },
  messages: { flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 },
  bubble: { maxWidth: "75%", padding: "10px 14px", borderRadius: 12, fontSize: 13, lineHeight: 1.4 },
  mine: { background: "#1a3a1a", border: "1px solid #7fff7f", alignSelf: "flex-end", borderBottomRightRadius: 4 },
  theirs: { background: "#1a1a1a", border: "1px solid #333", alignSelf: "flex-start", borderBottomLeftRadius: 4 },
  system: { background: "#1a1a2a", border: "1px solid #4444aa", alignSelf: "center", fontSize: 11, color: "#aaa", borderRadius: 8, padding: "6px 12px" },
  inputRow: { padding: "12px 16px", borderTop: "1px solid #333", display: "flex", gap: 8 },
  input: { flex: 1, background: "#1a1a1a", border: "1px solid #333", color: "#fff", borderRadius: 20, padding: "10px 16px", fontSize: 13 },
  send: { background: "#7fff7f", color: "#000", border: "none", borderRadius: 20, padding: "10px 18px", fontWeight: 700, fontSize: 13 },
  qrBtn: { background: "#1a3a1a", border: "1px solid #7fff7f", color: "#7fff7f", borderRadius: 8, padding: "10px 16px", margin: "0 16px 12px", fontSize: 13, fontWeight: 600 },
};

const INIT_MESSAGES = [
  { from: "system", text: "Trade created. USDC locked on Soroban." },
  { from: "merchant", text: "Hola! Estoy disponible. Pasa cuando quieras 🙌" },
  { from: "merchant", text: "Tengo los $500 MXN listos." },
];

export default function ChatRoom() {
  const { tradeId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState(INIT_MESSAGES);
  const [text, setText] = useState("");

  function send() {
    if (!text.trim()) return;
    setMessages(m => [...m, { from: "me", text }]);
    setText("");
  }

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <button style={s.back} onClick={() => navigate(-1)}>←</button>
        <div>
          <div style={s.title}>Farmacia Guadalupe</div>
          <div style={s.sub}>Trade {tradeId} · 🟢 Online</div>
        </div>
      </div>

      <div style={s.messages}>
        {messages.length === 0 && (
          <EmptyState icon="💬" title="No messages yet" hint="Say hi to coordinate the handoff." />
        )}
        {messages.map((m, i) => (
          <div key={i} style={m.from === "system" ? s.system : { ...s.bubble, ...(m.from === "me" ? s.mine : s.theirs) }}>
            {m.text}
          </div>
        ))}
      </div>

      <button style={s.qrBtn} onClick={() => navigate(`/qr/${tradeId}`)}>
        📱 Show QR Code to Merchant
      </button>

      <div style={s.inputRow}>
        <input style={s.input} value={text} onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()} placeholder="Message..." />
        <button style={s.send} onClick={send}>Send</button>
      </div>
    </div>
  );
}
