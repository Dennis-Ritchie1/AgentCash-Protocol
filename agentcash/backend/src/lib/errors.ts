export type ErrorCode =
  | "validation_error"
  | "not_found"
  | "invalid_transition"
  | "rate_limited"
  | "conflict";

const STATUS_BY_CODE: Record<ErrorCode, number> = {
  validation_error: 400,
  not_found: 404,
  invalid_transition: 409,
  rate_limited: 429,
  conflict: 409,
};

export class AppError extends Error {
  code: ErrorCode;
  status: number;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.code = code;
    this.status = STATUS_BY_CODE[code];
  }
}

export function errorBody(err: AppError) {
  return { error: err.code, message: err.message };
}
