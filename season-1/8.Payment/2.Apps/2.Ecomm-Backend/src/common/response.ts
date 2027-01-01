import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { AppError } from "./errors.js";

export function ok<T>(
  req: FastifyRequest,
  reply: FastifyReply,
  data: T,
  meta?: unknown,
  status = 200,
) {
  return reply
    .code(status)
    .send({ success: true, requestId: req.id, data, ...(meta ? { meta } : {}) });
}

export function parse<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new AppError(
      400,
      "VALIDATION_FAILED",
      "Invalid request",
      result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  return result.data;
}

export function pageParams(query: Record<string, unknown>) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  return { page, limit, offset: (page - 1) * limit };
}

export function listMeta(page: number, limit: number, total: number) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}
