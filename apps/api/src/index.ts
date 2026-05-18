import Fastify from "fastify";
import { cashRoutes } from "./routes/cash.js";
import { reputationRoutes } from "./routes/reputation.js";
import { bazaarRoutes } from "./routes/bazaar.js";
import { demoRoutes } from "./routes/demo.js";
import { fundRoutes } from "./routes/fund.js";
import { servicesRoutes } from "./routes/services.js";

const app = Fastify({ logger: true });

// x402 middleware — checks X-Payment header for paid routes
app.addHook("preHandler", async (req, reply) => {
  const price = (req.routeOptions as any).config?.price;
  if (!price) return; // free route

  const payment = req.headers["x-payment"];
  if (!payment) {
    return reply.code(402).send({
      error: "Payment Required",
      challenge: {
        amount_usdc: price,
        pay_to: process.env.PLATFORM_WALLET ?? "GXXXXXXX",
        memo: `agentcash:${req.routeOptions.url}`,
        network: process.env.STELLAR_NETWORK ?? "testnet",
      },
    });
  }
  // In production: verify signed XDR payment tx here
});

app.register(cashRoutes, { prefix: "/api/v1" });
app.register(reputationRoutes, { prefix: "/api/v1" });
app.register(bazaarRoutes, { prefix: "/api/v1" });
app.register(demoRoutes, { prefix: "/api/v1" });
app.register(fundRoutes, { prefix: "/api/v1" });
app.register(servicesRoutes, { prefix: "/api/v1" });

// Free: skill.md
app.get("/skill.md", async () => {
  const { readFileSync } = await import("fs");
  const { join, dirname } = await import("path");
  const { fileURLToPath } = await import("url");
  const __dirname = dirname(fileURLToPath(import.meta.url));
  return readFileSync(join(__dirname, "../../../skill/SKILL.md"), "utf8");
});

const port = Number(process.env.PORT ?? 3000);
app.listen({ port, host: "0.0.0.0" }, (err) => {
  if (err) { app.log.error(err); process.exit(1); }
  app.log.info(`AgentCash Protocol API running on port ${port}`);
});
