import React, { useState } from "react";

const API = "http://localhost:3000";

const s: Record<string, React.CSSProperties> = {
  terminal: { background: "#0d0d0d", border: "1px solid #333", borderRadius: 8, padding: 20, fontFamily: "monospace", fontSize: 13 },
  title: { color: "#7fff7f", marginBottom: 16, fontSize: 16 },
  btn: { background: "#1a3a1a", border: "1px solid #7fff7f", color: "#7fff7f", padding: "8px 20px", borderRadius: 4, fontSize: 13, marginBottom: 16 },
  step: { marginBottom: 12, padding: 10, background: "#111", borderRadius: 4, borderLeft: "3px solid #7fff7f" },
  label: { color: "#7fff7f", fontWeight: 700 },
  cost: { color: "#ffaa00", marginLeft: 8 },
  pre: { color: "#ccc", marginTop: 6, whiteSpace: "pre-wrap", wordBreak: "break-all", fontSize: 12 },
  total: { marginTop: 16, color: "#7fff7f", fontWeight: 700 },
};

export default function DemoTerminal() {
  const [steps, setSteps] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState<number | null>(null);

  async function runDemo() {
    setLoading(true);
    setSteps([]);
    try {
      const res = await fetch(`${API}/api/v1/demo/run`, { method: "POST" });
      const data = await res.json();
      setSteps(data.steps ?? []);
      setTotal(data.total_cost_usdc ?? null);
    } catch {
      setSteps([{ step: "error", name: "API unreachable", result: { message: "Start the API: cd apps/api && npm run dev" } }]);
    }
    setLoading(false);
  }

  return (
    <div style={s.terminal}>
      <div style={s.title}>🤖 6-Step Agent Demo</div>
      <button style={s.btn} onClick={runDemo} disabled={loading}>
        {loading ? "Running..." : "▶ Run Demo"}
      </button>
      {steps.map((step, i) => (
        <div key={i} style={s.step}>
          <span style={s.label}>Step {step.step}: {step.name}</span>
          <span style={s.cost}>{step.cost}</span>
          <pre style={s.pre}>{JSON.stringify(step.result, null, 2)}</pre>
        </div>
      ))}
      {total !== null && <div style={s.total}>Total cost: ${total} USDC</div>}
    </div>
  );
}
