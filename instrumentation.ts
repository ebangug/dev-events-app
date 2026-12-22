export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // Skip during `next build`; only log from a running server
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

  if (!token || !host) {
    if (process.env.NODE_ENV !== "production") {
      const missing = !token
        ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN"
        : "NEXT_PUBLIC_POSTHOG_HOST";
      console.warn(
        `${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`,
      );
    }
    return;
  }

  try {
    const { BatchLogRecordProcessor, LoggerProvider } = await import(
      "@opentelemetry/sdk-logs"
    );
    const { OTLPLogExporter } = await import(
      "@opentelemetry/exporter-logs-otlp-http"
    );
    const { SeverityNumber } = await import("@opentelemetry/api-logs");
    const { resourceFromAttributes } = await import("@opentelemetry/resources");

    const loggerProvider = new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": "jsmastery-dev-events",
      }),
      processors: [
        new BatchLogRecordProcessor({
          exporter: new OTLPLogExporter({
            url: `${host.replace(/\/$/, "")}/i/v1/logs`,
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
        }),
      ],
    });

    const logger = loggerProvider.getLogger("jsmastery-dev-events");

    logger.emit({
      body: "Next.js server started",
      severityNumber: SeverityNumber.INFO,
      attributes: {
        runtime: "nodejs",
        environment: process.env.NODE_ENV,
      },
    });

    // Flush any pending logs at shutdown, with a bounded wait
    process.once("SIGTERM", () => {
      Promise.race([
        loggerProvider.forceFlush().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]).finally(() => {
        process.kill(process.pid, "SIGTERM");
      });
    });
  } catch (error) {
    // Log export must never break the app
    console.warn("PostHog log export could not be initialised", error);
  }
}
