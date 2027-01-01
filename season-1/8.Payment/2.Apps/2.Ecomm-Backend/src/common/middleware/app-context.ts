import type { FastifyReply, FastifyRequest } from "fastify";
import { AppError } from "../errors.js";
import { compareVersions } from "../utils/semver.js";
import { queryOne } from "../../database/pool.js";

type AppRow = {
  id: number;
  code: string;
  platform: string;
  is_active: boolean;
  min_supported_version: string;
};

export async function validateAppContext(
  req: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  if (req.url.startsWith("/webhooks") || req.url === "/health") return;

  const code = req.headers["x-app-code"];
  const version = req.headers["x-app-version"];
  const build = req.headers["x-build-number"];
  const platform = req.headers["x-platform"];

  if (!code || !version || !build || !platform) {
    throw new AppError(
      400,
      "MISSING_HEADERS",
      "X-App-Code, X-App-Version, X-Build-Number and X-Platform are required",
    );
  }

  const app = await queryOne<AppRow>(
    "SELECT id, code, platform, is_active, min_supported_version FROM apps WHERE code = $1",
    [code],
  );
  if (!app) {
    throw new AppError(403, "APP_BLOCKED", `Unknown app ${code}`);
  }
  if (!app.is_active) {
    throw new AppError(403, "APP_BLOCKED", `App ${code} is blocked`);
  }
  if (compareVersions(String(version), app.min_supported_version) < 0) {
    throw new AppError(
      426,
      "APP_UPDATE_REQUIRED",
      `Minimum supported version is ${app.min_supported_version}`,
    );
  }

  req.appCtx = {
    appId: app.id,
    appCode: app.code,
    appVersion: String(version),
    buildNumber: Number(build) || 0,
    platform: String(platform),
  };
}

export function clientIp(req: FastifyRequest): string {
  return req.ip ?? "127.0.0.1";
}

export function userAgentInfo(req: FastifyRequest) {
  const ua = String(req.headers["user-agent"] ?? "");
  const browser = /Chrome|CriOS/.test(ua)
    ? "Chrome"
    : /Safari/.test(ua) && !/Chrome/.test(ua)
      ? "Safari"
      : /Firefox/.test(ua)
        ? "Firefox"
        : "Other";
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Mac OS/.test(ua)
        ? "macOS"
        : /Windows/.test(ua)
          ? "Windows"
          : "Other";
  return { userAgent: ua, browser, os };
}
