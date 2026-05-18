import React, { useState } from "react";
import DemoTerminal from "./components/DemoTerminal.js";
import BazaarFeed from "./components/BazaarFeed.js";
import ReputationPanel from "./components/ReputationPanel.js";
import ServiceCatalog from "./components/ServiceCatalog.js";
import FundWidget from "./components/FundWidget.js";

const TABS = ["Demo", "Bazaar", "Reputation", "Services", "Fund"] as const;
type Tab = (typeof TABS)[number];

const styles: Record<string, React.CSSProperties> = {
  header: { background: "#111", borderBottom: "1px solid #333", padding: "16px 24px", display: "flex", alignItems: "center", gap: 12 },
  logo: { fontSize: 24, fontWeight: 700, color: "#7fff7f" },
  subtitle: { fontSize: 12, color: "#888" },
  nav: { display: "flex", gap: 4, padding: "12px 24px", borderBottom: "1px solid #222" },
  tab: { padding: "6px 16px", border: "1px solid #333", borderRadius: 4, background: "transparent", color: "#aaa", fontSize: 13 },
  tabActive: { padding: "6px 16px", border: "1px solid #7fff7f", borderRadius: 4, background: "#0d1f0d", color: "#7fff7f", fontSize: 13 },
  content: { padding: 24, maxWidth: 900, margin: "0 auto" },
};

export default function App() {
  const [tab, setTab] = useState<Tab>("Demo");

  return (
    <div>
      <header style={styles.header}>
        <span style={styles.logo}>🍄 AgentCash Protocol</span>
        <span style={styles.subtitle}>x402 · Soroban · Stellar Testnet</span>
      </header>
      <nav style={styles.nav}>
        {TABS.map((t) => (
          <button key={t} style={tab === t ? styles.tabActive : styles.tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
      <main style={styles.content}>
        {tab === "Demo" && <DemoTerminal />}
        {tab === "Bazaar" && <BazaarFeed />}
        {tab === "Reputation" && <ReputationPanel />}
        {tab === "Services" && <ServiceCatalog />}
        {tab === "Fund" && <FundWidget />}
      </main>
    </div>
  );
}
