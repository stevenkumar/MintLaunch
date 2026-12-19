/**
 * API envelope + central error handler.
 *
 * docs/AGENTS.md §4: every response leaves the API through `sendSuccess()` or
 * `sendError()`, and every thrown error is funnelled through `errorHandler`.
 * Routes must never hand-roll `res.status(...).json({...})`.
 *
 * This is `core/` infrastructure: it knows nothing about templates, sites or
 * leads (the 80/20 rule — docs/AGENTS.md §2).
 */

import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import {
  ERROR_CODES,
  createFailure,
  createMeta,
  createSuccess,
  type ApiError,
  type ApiErrorDetail,
  type ApiFailure,
  type ApiSuccess,
  type ErrorCode,
} from "@mintlaunch/shared";
import { logger } from "./logger";
import { TimeoutError } from "./withTimeout";

const INTERNAL_MESSAGE = "An unexpected error occurred.";

/** Thrown anywhere in the stack; the central handler turns it into the envelope. */
export class AppError extends Error {
  public readonly code: ErrorCode | string;
  public readonly status: number;
  public readonly details: ApiErrorDetail[];
  /** When false the original message is replaced before it reaches a client. */
  public readonly expose: boolean;

  constructor(
    code: ErrorCode | string,
    message: string,
    status = 500,
    details: ApiErrorDetail[] = [],
    expose = true,
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.expose = expose;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/** Ready-made AppErrors for the codes we actually use. */
export const httpError = {
  badRequest: (message: string, details: ApiErrorDetail[] = []): AppError =>
    new AppError(ERROR_CODES.BAD_REQUEST, message, 400, details),
  unauthorized: (message = "Authentication required."): AppError =>
    new AppError(ERROR_CODES.UNAUTHORIZED, message, 401),
  /** Login rejected: the email/password pair matched no account. */
  invalidCredentials: (message = "Email or password is incorrect."): AppError =>
    new AppError(ERROR_CODES.INVALID_CREDENTIALS, message, 401),
  forbidden: (message = "You do not have access to this resource."): AppError =>
    new AppError(ERROR_CODES.FORBIDDEN, message, 403),
  notFound: (message = "The requested resource was not found."): AppError =>
    new AppError(ERROR_CODES.NOT_FOUND, message, 404),
  conflict: (message: string, details: ApiErrorDetail[] = []): AppError =>
    new AppError(ERROR_CODES.CONFLICT, message, 409, details),
  validation: (message = "Request validation failed.", details: ApiErrorDetail[] = []): AppError =>
    new AppError(ERROR_CODES.VALIDATION_ERROR, message, 400, details),
  serviceUnavailable: (message: string, details: ApiErrorDetail[] = []): AppError =>
    new AppError(ERROR_CODES.SERVICE_UNAVAILABLE, message, 503, details),
  dbUnavailable: (message = "The database is temporarily unavailable. Please retry."): AppError =>
    new AppError(ERROR_CODES.DB_UNAVAILABLE, message, 503),
  /** Never leaks internals: `expose: false` swaps in a generic message. */
  internal: (message = INTERNAL_MESSAGE): AppError =>
    new AppError(ERROR_CODES.INTERNAL_ERROR, message, 500, [], false),
};

/** Correlation id set by `requestIdMiddleware`. */
function requestIdOf(res: Response): string {
  const locals = res.locals as { requestId?: unknown };
  return typeof locals.requestId === "string" ? locals.requestId : randomUUID();
}

export interface SendSuccessOptions {
  /** Defaults to 200. */
  status?: number;
  /** Extra non-sensitive `meta` fields. */
  meta?: Record<string, unknown>;
}

/** Wrap `data` in the success envelope and send it. */
export function sendSuccess<T>(
  res: Response,
  data: T,
  options: SendSuccessOptions = {},
): Response {
  const status = options.status ?? 200;
  const meta = createMeta({ ...(options.meta ?? {}), requestId: requestIdOf(res) });
  const payload: ApiSuccess<T> = createSuccess(data, meta);

  return res.status(status).json(payload);
}

/** Send a pre-built failure envelope. */
export function sendError(res: Response, error: ApiError, status: number): Response {
  const payload: ApiFailure = createFailure(error.code, error.message, error.details);

  return res.status(status).json(payload);
}

export interface ResolvedError {
  error: ApiError;
  status: number;
}

const PRISMA_KNOWN_CODE = /^P\d{4}$/;
const PRISMA_CONNECTION_CODE = /^P1\d{3}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPrismaKnownRequestError(value: unknown): value is { code: string } {
  if (!isPlainObject(value)) {
    return false;
  }
  const candidate = value as { name?: unknown; code?: unknown };
  return (
    candidate.name === "PrismaClientKnownRequestError" &&
    typeof candidate.code === "string" &&
    PRISMA_KNOWN_CODE.test(candidate.code)
  );
}

/** Connection/auth/timeout class of Prisma and Node errors. */
function isDatabaseUnavailable(value: unknown): boolean {
  if (value instanceof TimeoutError) {
    return true;
  }
  if (!isPlainObject(value)) {
    return false;
  }

  const candidate = value as { name?: unknown; code?: unknown };
  if (candidate.name === "PrismaClientInitializationError") {
    return true;
  }
  if (typeof candidate.code === "string") {
    if (PRISMA_CONNECTION_CODE.test(candidate.code)) {
      return true;
    }
    return (
      candidate.code === "ECONNREFUSED" ||
      candidate.code === "ENOTFOUND" ||
      candidate.code === "ETIMEDOUT" ||
      candidate.code === "EAI_AGAIN" ||
      candidate.code === "ECONNRESET"
    );
  }
  return false;
}

function zodToDetails(error: ZodError): ApiErrorDetail[] {
  return error.issues.map((issue) => ({
    ...(issue.path.length > 0 ? { path: issue.path.join(".") } : {}),
    message: issue.message,
    code: String(issue.code),
  }));
}

/** Normalise any thrown value into the envelope's error shape plus a status. */
export function toApiError(value: unknown): ResolvedError {
  if (value instanceof AppError) {
    const expose = value.expose;
    return {
      status: value.status,
      error: {
        code: value.code,
        message: expose ? value.message : INTERNAL_MESSAGE,
        details: expose ? value.details : [],
      },
    };
  }

  if (value instanceof ZodError) {
    return {
      status: 400,
      error: {
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Request validation failed.",
        details: zodToDetails(value),
      },
    };
  }

  // express/body-parser rejects unparseable JSON with a SyntaxError carrying
  // `type: "entity.parse.failed"`. A malformed client payload is a 4xx, not
  // an internal failure — without this it would fall through to 500.
  if (isPlainObject(value)) {
    const candidate = value as { type?: unknown };
    if (candidate.type === "entity.parse.failed") {
      return {
        status: 400,
        error: {
          code: ERROR_CODES.BAD_REQUEST,
          message: "Request body is not valid JSON.",
          details: [],
        },
      };
    }
  }

  if (isDatabaseUnavailable(value)) {
    return {
      status: 503,
      error: {
        code: ERROR_CODES.DB_UNAVAILABLE,
        message: "The database is temporarily unavailable. Please retry.",
        details: [],
      },
    };
  }

  if (isPrismaKnownRequestError(value)) {
    const code = value.code;

    if (code === "P2025" || code === "P2016" || code === "P2017") {
      return {
        status: 404,
        error: { code: ERROR_CODES.NOT_FOUND, message: "The requested resource was not found.", details: [] },
      };
    }
    if (code === "P2002") {
      return {
        status: 409,
        error: {
          code: ERROR_CODES.CONFLICT,
          message: "A record with the same unique value already exists.",
          details: [],
        },
      };
    }
    if (code === "P2003" || code === "P2014" || code === "P2015") {
      return {
        status: 409,
        error: {
          code: ERROR_CODES.CONFLICT,
          message: "The operation conflicts with related records.",
          details: [],
        },
      };
    }
  }

  return {
    status: 500,
    error: { code: ERROR_CODES.INTERNAL_ERROR, message: INTERNAL_MESSAGE, details: [] },
  };
}

/** Attach (or regenerate) a correlation id before any handler runs. */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.header("x-request-id");
  const sanitised =
    typeof incoming === "string"
      ? incoming.replace(/[\r\n]/g, "").trim().slice(0, 128)
      : "";

  res.locals.requestId = sanitised.length > 0 ? sanitised : randomUUID();
  next();
}

/** One structured line per completed request. */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  res.on("finish", () => {
    logger.info("request", {
      requestId: requestIdOf(res),
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
    });
  });

  next();
}

/** Express 5 central error handler — 4 params is what makes Express treat it as one. */
export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const resolved = toApiError(error);

  const logPayload = {
    requestId: requestIdOf(res),
    method: req.method,
    path: req.originalUrl,
    status: resolved.status,
    code: resolved.error.code,
    reason: error instanceof Error ? error.message : String(error),
  };

  if (resolved.status >= 500) {
    logger.error("request failed", logPayload);
  } else {
    logger.warn("request rejected", logPayload);
  }

  if (res.headersSent) {
    next(error);
    return;
  }

  sendError(res, resolved.error, resolved.status);
}

/** Terminal middleware for unmatched routes. */
export function notFoundHandler(req: Request, res: Response): void {
  sendError(
    res,
    {
      code: ERROR_CODES.NOT_FOUND,
      message: `Cannot ${req.method} ${req.path}`,
      details: [],
    },
    404,
  );
}
