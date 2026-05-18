import React from "react";
import { Routes, Route, NavLink, useNavigate } from "react-router-dom";
import Home from "./pages/Home.js";
import ExploreMap from "./pages/ExploreMap.js";
import ChatRoom from "./pages/ChatRoom.js";
import QRReveal from "./pages/QRReveal.js";
import ClaimQR from "./pages/ClaimQR.js";
import Explore from "./pages/Explore.js";
import CETESScreen from "./pages/CETESScreen.js";
import BlendScreen from "./pages/BlendScreen.js";

const navStyle: React.CSSProperties = {
  position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
  width: "100%", maxWidth: 430, background: "#1a1a1a",
  borderTop: "1px solid #333", display: "flex", justifyContent: "space-around",
  padding: "10px 0 16px",
};

const linkStyle = ({ isActive }: { isActive: boolean }): React.CSSProperties => ({
  display: "flex", flexDirection: "column", alignItems: "center",
  fontSize: 10, color: isActive ? "#7fff7f" : "#666", textDecoration: "none", gap: 2,
});

export default function App() {
  return (
    <div style={{ paddingBottom: 70 }}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/map" element={<ExploreMap />} />
        <Route path="/chat/:tradeId" element={<ChatRoom />} />
        <Route path="/qr/:tradeId" element={<QRReveal />} />
        <Route path="/claim/:id" element={<ClaimQR />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/cetes" element={<CETESScreen />} />
        <Route path="/blend" element={<BlendScreen />} />
      </Routes>
      <nav style={navStyle}>
        <NavLink to="/" style={linkStyle} end><span>🏠</span><span>Home</span></NavLink>
        <NavLink to="/map" style={linkStyle}><span>🗺️</span><span>Map</span></NavLink>
        <NavLink to="/explore" style={linkStyle}><span>💎</span><span>Explore</span></NavLink>
      </nav>
    </div>
  );
}
