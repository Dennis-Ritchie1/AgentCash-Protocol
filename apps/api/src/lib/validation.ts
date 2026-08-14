import { AppError } from "./errors.js";

export function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new AppError("validation_error", message);
}

export function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

export function isPositiveNumber(v: unknown): boolean {
  const n = Number(v);
  return Number.isFinite(n) && n > 0;
}
