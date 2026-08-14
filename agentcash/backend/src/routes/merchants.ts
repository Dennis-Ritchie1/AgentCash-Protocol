import type { FastifyInstance } from "fastify";
import { nanoid } from "nanoid";
import { assert, isNonEmptyString, isPositiveNumber } from "../lib/validation.js";
import { AppError, errorBody } from "../lib/errors.js";
import * as auditLog from "../lib/audit-log.js";
import { trades } from "./trades.js";

interface MerchantProfile {
  address: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  rate: number;
  available: boolean;
  max_usdc: number;
  registered_at: string;
}

const merchants = new Map<string, MerchantProfile>();

export async function merchantsRoutes(app: FastifyInstance) {
  // POST /api/merchants — register merchant
  app.post("/merchants", async (req, reply) => {
    const body = req.body as Partial<MerchantProfile>;
    try {
      assert(isNonEmptyString(body.name), "name is required");
      assert(isNonEmptyString(body.location), "location is required");
      if (body.rate !== undefined) assert(isPositiveNumber(body.rate), "rate must be a positive number");
      if (body.max_usdc !== undefined) assert(isPositiveNumber(body.max_usdc), "max_usdc must be a positive number");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }

    const address = body.address ?? `G${nanoid(55)}`;
    const profile: MerchantProfile = {
      address,
      name: body.name ?? "Unknown",
      location: body.location ?? "",
      lat: body.lat ?? 0,
      lng: body.lng ?? 0,
      rate: body.rate ?? 17.0,
      available: body.available ?? true,
      max_usdc: body.max_usdc ?? 100,
      registered_at: new Date().toISOString(),
    };
    merchants.set(address, profile);
    auditLog.record("merchant.registered", address, undefined, { name: profile.name });
    return reply.code(201).send(profile);
  });

  // GET /api/merchants — list available
  app.get("/merchants", async (req) => {
    const { available } = req.query as { available?: string };
    let list = [...merchants.values()];
    if (available === "true") list = list.filter((m) => m.available);
    return { merchants: list, count: list.length };
  });

  // GET /api/merchants/:address — profile
  app.get("/merchants/:address", async (req, reply) => {
    const { address } = req.params as { address: string };
    const m = merchants.get(address);
    if (!m) return reply.code(404).send({ error: "not_found", message: "merchant not found" });
    return m;
  });

  // PATCH /api/merchants/:address/availability
  app.patch("/merchants/:address/availability", async (req, reply) => {
    const { address } = req.params as { address: string };
    const { available } = req.body as { available: boolean };
    const m = merchants.get(address);
    if (!m) return reply.code(404).send({ error: "not_found", message: "merchant not found" });
    m.available = available;
    auditLog.record("merchant.availability_changed", address, undefined, { available });
    return m;
  });

  // PATCH /api/merchants/:address — update profile fields
  app.patch("/merchants/:address", async (req, reply) => {
    const { address } = req.params as { address: string };
    const m = merchants.get(address);
    if (!m) return reply.code(404).send({ error: "not_found", message: "merchant not found" });

    const body = req.body as Partial<MerchantProfile>;
    try {
      if (body.name !== undefined) assert(isNonEmptyString(body.name), "name must be non-empty");
      if (body.location !== undefined) assert(isNonEmptyString(body.location), "location must be non-empty");
      if (body.rate !== undefined) assert(isPositiveNumber(body.rate), "rate must be a positive number");
      if (body.max_usdc !== undefined) assert(isPositiveNumber(body.max_usdc), "max_usdc must be a positive number");
    } catch (err) {
      if (err instanceof AppError) return reply.code(err.status).send(errorBody(err));
      throw err;
    }

    Object.assign(m, {
      name: body.name ?? m.name,
      location: body.location ?? m.location,
      lat: body.lat ?? m.lat,
      lng: body.lng ?? m.lng,
      rate: body.rate ?? m.rate,
      max_usdc: body.max_usdc ?? m.max_usdc,
    });
    auditLog.record("merchant.profile_updated", address);
    return m;
  });

  // DELETE /api/merchants/:address — account deletion, blocked while trades are open
  app.delete("/merchants/:address", async (req, reply) => {
    const { address } = req.params as { address: string };
    if (!merchants.has(address)) {
      return reply.code(404).send({ error: "not_found", message: "merchant not found" });
    }
    const hasOpenTrades = [...trades.values()].some(
      (t) => t.seller === address && (t.state === "pending" || t.state === "locked")
    );
    if (hasOpenTrades) {
      const err = new AppError("conflict", "cannot delete a merchant with open trades");
      return reply.code(err.status).send(errorBody(err));
    }
    merchants.delete(address);
    auditLog.record("merchant.deleted", address);
    return reply.code(204).send();
  });

  // GET /api/merchants/:address/trades — merchant's trade inbox
  app.get("/merchants/:address/trades", async (req, reply) => {
    const { address } = req.params as { address: string };
    if (!merchants.has(address)) {
      return reply.code(404).send({ error: "not_found", message: "merchant not found" });
    }
    const { state } = req.query as { state?: string };
    let inbox = [...trades.values()].filter((t) => t.seller === address);
    if (state) inbox = inbox.filter((t) => t.state === state);
    inbox.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { trades: inbox, count: inbox.length };
  });
}
