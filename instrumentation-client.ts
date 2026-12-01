import * as Sentry from "@sentry/nextjs";

console.log("CLIENT ENV CHECK:", {
  NODE_ENV: process.env.NODE_ENV,
  VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
  HAS_DSN: Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN),
});

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  environment: process.env.NEXT_PUBLIC_VERCEL_ENV,

  debug: true,

  beforeSend(event) {
    if (process.env.NEXT_PUBLIC_VERCEL_ENV !== "production") {
      return null;
    }

    return event;
  },

  tracesSampler: () => {
    return process.env.NEXT_PUBLIC_VERCEL_ENV === "production"
      ? 1
      : 0;
  },

  integrations: [Sentry.replayIntegration()],

  replaysSessionSampleRate:
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? 0.1 : 0,

  replaysOnErrorSampleRate:
    process.env.NEXT_PUBLIC_VERCEL_ENV === "production" ? 1 : 0,
});

export const onRouterTransitionStart =
  Sentry.captureRouterTransitionStart;