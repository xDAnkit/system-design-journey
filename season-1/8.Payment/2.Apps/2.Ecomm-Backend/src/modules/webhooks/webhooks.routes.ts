import type { FastifyInstance, FastifyRequest } from "fastify";
import { ok } from "../../common/response.js";
import { handleWebhook } from "./webhooks.service.js";

export async function webhookRoutes(app: FastifyInstance) {
  app.register(async (scope) => {
    scope.addContentTypeParser(
      "application/json",
      { parseAs: "buffer" },
      (req: FastifyRequest, body: Buffer | string, done) => {
        const raw = typeof body === "string" ? body : body.toString("utf8");
        req.rawBody = raw;
        try {
          done(null, JSON.parse(raw || "{}"));
        } catch {
          done(null, {});
        }
      },
    );

    const handler =
      (route: "NEW" | "LEGACY") =>
      async (req: FastifyRequest, reply: any) => {
        const gatewayCode = String((req.params as any).gateway_code ?? "");
        const result = await handleWebhook({
          gatewayCode,
          route,
          rawBody: req.rawBody ?? "",
          headers: req.headers as Record<string, any>,
          ip: req.ip,
        });
        return ok(req, reply, result);
      };

    scope.post("/webhooks/legacy/:gateway_code", handler("LEGACY"));
    scope.post("/webhooks/:gateway_code", handler("NEW"));
  });
}
