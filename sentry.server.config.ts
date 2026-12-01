import * as Sentry from "@sentry/nextjs";

if (process.env.VERCEL_ENV === "production") {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: "production",
    tracesSampleRate: 1,
  });
}