import React from "react";

const s: Record<string, React.CSSProperties> = {
  wrap: { textAlign: "center", padding: "40px 20px", color: "#888" },
  icon: { fontSize: 32, marginBottom: 10 },
  title: { fontSize: 14, fontWeight: 600, color: "#ccc", marginBottom: 4 },
  hint: { fontSize: 12, color: "#777" },
};

interface EmptyStateProps {
  icon?: string;
  title: string;
  hint?: string;
}

export default function EmptyState({ icon = "🍄", title, hint }: EmptyStateProps) {
  return (
    <div style={s.wrap} role="status">
      <div style={s.icon} aria-hidden="true">{icon}</div>
      <div style={s.title}>{title}</div>
      {hint && <div style={s.hint}>{hint}</div>}
    </div>
  );
}
