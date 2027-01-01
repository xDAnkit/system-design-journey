import crypto from "node:crypto";
import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";
import compress from "@fastify/compress";
import { AppError } from "./common/errors.js";
import { validateAppContext } from "./common/middleware/app-context.js";
import { queryOne } from "./database/pool.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { ordersRoutes } from "./modules/orders/orders.routes.js";
import { paymentRoutes } from "./modules/payments/payments.routes.js";
import { paymentGatewayRoutes } from "./modules/payment-gateways/payment-gateways.routes.js";
import { webhookRoutes } from "./modules/webhooks/webhooks.routes.js";
import { refundRoutes } from "./modules/refunds/refunds.routes.js";
import { appsRoutes } from "./modules/apps/apps.routes.js";
import {
  activityLogRoutes,
} from "./modules/activity-logs/activity-logs.service.js";
import { auditLogRoutes } from "./modules/audit-logs/audit-logs.service.js";
import { adminReportRoutes } from "./modules/admin-reports/admin-reports.routes.js";

export async function buildApp() {
  const app = Fastify({
    logger: false,
    genReqId: (req) =>
      typeof req.headers["x-request-id"] === "string" && req.headers["x-request-id"]
        ? (req.headers["x-request-id"] as string)
        : crypto.randomUUID(),
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: true });
  await app.register(compress, { global: true });

  app.addHook("onRequest", async (req, reply) => {
    reply.header("x-request-id", req.id);
  });
  app.addHook("onRequest", validateAppContext);

  app.setErrorHandler((error: any, req, reply) => {
    if (error instanceof AppError) {
      return reply.code(error.statusCode).send({
        success: false,
        requestId: req.id,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details ? { details: error.details } : {}),
        },
      });
    }
    if (error?.validation) {
      return reply.code(400).send({
        success: false,
        requestId: req.id,
        error: { code: "VALIDATION_FAILED", message: error.message },
      });
    }
    if (error?.code === "23505") {
      return reply.code(409).send({
        success: false,
        requestId: req.id,
        error: { code: "CONFLICT", message: "Duplicate resource" },
      });
    }
    if (error?.code === "23503") {
      return reply.code(400).send({
        success: false,
        requestId: req.id,
        error: { code: "VALIDATION_FAILED", message: "Bad reference in request" },
      });
    }
    console.error("[error]", error);
    return reply.code(500).send({
      success: false,
      requestId: req.id,
      error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
    });
  });

  app.get("/health", async (req, reply) => {
    const row = await queryOne("SELECT 1 AS ok");
    return reply.send({ success: true, requestId: req.id, data: { status: row ? "ok" : "down" } });
  });

  await app.register(webhookRoutes);

  await app.register(async (api) => {
    await api.register(authRoutes);
    await api.register(ordersRoutes);
    await api.register(paymentGatewayRoutes);
    await api.register(paymentRoutes);
    await api.register(refundRoutes);
    await api.register(appsRoutes);
    await api.register(activityLogRoutes);
    await api.register(auditLogRoutes);
    await api.register(adminReportRoutes);
  });

  app.setNotFoundHandler((req, reply) => {
    reply.code(404).send({
      success: false,
      requestId: req.id,
      error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.url} not found` },
    });
  });

  return app;
}
