export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (what = "Resource") =>
  new AppError(404, "NOT_FOUND", `${what} not found`);

export const unauthorized = (message = "Missing or invalid session") =>
  new AppError(401, "UNAUTHORIZED", message);

export const forbidden = (message = "Not allowed") =>
  new AppError(403, "FORBIDDEN", message);

export const badRequest = (code: string, message: string, details?: unknown) =>
  new AppError(400, code, message, details);
