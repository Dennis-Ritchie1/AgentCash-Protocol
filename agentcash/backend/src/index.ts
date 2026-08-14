import Fastify from "fastify";
import { tradesRoutes, trades } from "./routes/trades.js";
import { merchantsRoutes } from "./routes/merchants.js";
import { chatRoutes } from "./routes/chat.js";
import * as auditLog from "./lib/audit-log.js";

const app = Fastify({ logger: true });

app.register(tradesRoutes, { prefix: "/api" });
app.register(merchantsRoutes, { prefix: "/api" });
app.register(chatRoutes, { prefix: "/api" });

app.get("/health", async () => ({
  status: "ok",
  service: "agentcash-backend",
  port: 3002,
  uptime_seconds: Math.round(process.uptime()),
  open_trades: [...trades.values()].filter((t) => t.state === "pending" || t.state === "locked").length,
}));

// GET /api/audit — recent audit log entries, for ops visibility
app.get("/api/audit", async (req) => {
  const { limit } = req.query as { limit?: string };
  return { entries: auditLog.list(Number(limit ?? 50)) };
});

const port = Number(process.env.PORT ?? 3002);
app.listen({ port, host: "0.0.0.0" }, (err) => {
  if (err) { app.log.error(err); process.exit(1); }
  app.log.info(`AgentCash P2P Backend running on port ${port}`);
});
