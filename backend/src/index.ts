import { cors } from "@elysiajs/cors";
import { Elysia, t } from "elysia";
import { getMailConfig, sendViewingEmails } from "./email";
import { validateViewingRequest } from "./validation";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 6;
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    requestLog.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return false;
}

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const healthPayload = () => ({
  status: "ok",
  service: "aurelia-backend",
  smtpConfigured: Boolean(getMailConfig()),
  timestamp: new Date().toISOString(),
});

export const app = new Elysia()
  .use(
    cors({
      origin: process.env.CORS_ORIGIN ? allowedOrigins : true,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type"],
    })
  )
  .get("/health", healthPayload)
  .get("/api/health", healthPayload)
  .post(
    "/api/contact",
    async ({ body, request, set }) => {
      const forwardedFor = request.headers.get("x-forwarded-for") || "local";
      const clientIp = forwardedFor.split(",")[0]?.trim() || "local";

      if (isRateLimited(clientIp)) {
        set.status = 429;
        return {
          ok: false,
          error: "Too many viewing requests in a short time. Please wait a minute and try again.",
        };
      }

      const validation = validateViewingRequest(body);
      if (!validation.valid) {
        set.status = 400;
        return {
          ok: false,
          error: validation.error,
        };
      }

      try {
        const result = await sendViewingEmails(validation.data);
        set.status = 200;
        return {
          ok: true,
          message: "Your private viewing request has been sent.",
          referenceId: result.referenceId,
          visitorConfirmationSent: result.visitorConfirmationSent,
        };
      } catch (error) {
        console.error("Failed to send viewing email:", error);
        const message =
          error instanceof Error && error.message.includes("not configured")
            ? error.message
            : "Unable to send email right now. Please verify SMTP settings or try again shortly.";
        set.status = 502;
        return {
          ok: false,
          error: message,
        };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        phone: t.String(),
        preferredDate: t.String(),
        message: t.String(),
        residence: t.Optional(t.String()),
      }),
    }
  );

if (import.meta.main) {
  const port = Number.parseInt(process.env.PORT || "3001", 10);
  app.listen(port);
  console.log(`The Aurelia Elysia backend listening on http://localhost:${port}`);
}

export default app;
