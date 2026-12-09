import Fastify from "fastify";
import cors from "@fastify/cors";
import { ZodError } from "zod";
import { createHabitRoute } from "./routes/create-habit";
import { dayRoute } from "./routes/day";
import { toggleHabitRoute } from "./routes/toggle-habit";
import { summaryRoute } from "./routes/summary";

export function buildApp() {
  const app = Fastify();

  app.register(cors, { methods: ["GET", "POST", "PATCH"] });
  app.register(createHabitRoute);
  app.register(dayRoute);
  app.register(toggleHabitRoute);
  app.register(summaryRoute);

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        message: "Validation error",
        issues: error.issues,
      });
    }

    // Errors raised by Fastify itself, such as malformed JSON, carry a 4xx status.
    if (isClientError(error)) {
      return reply.status(error.statusCode).send({ message: error.message });
    }

    app.log.error(error);
    return reply.status(500).send({ message: "Internal server error" });
  });

  return app;
}

function isClientError(
  error: unknown,
): error is { statusCode: number; message: string } {
  return (
    error instanceof Error &&
    "statusCode" in error &&
    typeof error.statusCode === "number" &&
    error.statusCode >= 400 &&
    error.statusCode < 500
  );
}
