import { buildApp } from "./app";

const port = Number(process.env.PORT ?? 3333);
const allowedOrigins = process.env.CORS_ORIGIN?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = buildApp({
  allowedOrigins: allowedOrigins?.length ? allowedOrigins : undefined,
});

app
  .listen({ port, host: "0.0.0.0" })
  .then(() => {
    console.log(`Server is running on port ${port}`);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
