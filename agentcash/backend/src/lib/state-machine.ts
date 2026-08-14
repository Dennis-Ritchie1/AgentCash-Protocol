import { AppError } from "./errors.js";

export type TradeState = "pending" | "locked" | "completed" | "cancelled" | "refunded";

const ALLOWED_TRANSITIONS: Record<TradeState, TradeState[]> = {
  pending: ["locked", "cancelled"],
  locked: ["completed", "refunded"],
  completed: [],
  cancelled: [],
  refunded: [],
};

export function canTransition(from: TradeState, to: TradeState): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function assertTransition(from: TradeState, to: TradeState): void {
  if (!canTransition(from, to)) {
    throw new AppError(
      "invalid_transition",
      `cannot transition trade from "${from}" to "${to}"`
    );
  }
}
