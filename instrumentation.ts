import * as Sentry from "@sentry/nextjs";

export async function register() {
  console.log("SENTRY ENV CHECK:", {
    NODE_ENV: process.env.NODE_ENV,
    VERCEL_ENV: process.env.VERCEL_ENV,
    SENTRY_ENABLED: process.env.SENTRY_ENABLED,
  });

  if (process.env.SENTRY_ENABLED !== "true") {
    return;
  }

  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./sentry.edge.config");
  }
}

export const onRequestError = Sentry.captureRequestError;
