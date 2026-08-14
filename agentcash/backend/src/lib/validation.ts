import { AppError } from "./errors.js";

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new AppError("validation_error", message);
}

export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export function isPositiveNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v > 0;
}

export function isStellarAddress(v: unknown): v is string {
  return typeof v === "string" && /^G[A-Z0-9]{55}$/.test(v);
}
