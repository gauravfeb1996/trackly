import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,

  environment: process.env.VERCEL_ENV,

  debug: true,

  beforeSend(event) {
    if (process.env.VERCEL_ENV !== "production") {
      return null;
    }

    return event;
  },

  tracesSampler: () => {
    return process.env.VERCEL_ENV === "production" ? 1 : 0;
  },
});