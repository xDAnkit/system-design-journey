export type Db = {
  query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }>;
};

export type UserCtx = { id: number; email: string; role: string; jti: string };

export type AppCtx = {
  appId: number;
  appCode: string;
  appVersion: string;
  buildNumber: number;
  platform: string;
};

declare module "fastify" {
  interface FastifyRequest {
    user?: UserCtx;
    appCtx?: AppCtx;
    rawBody?: string;
  }
}
