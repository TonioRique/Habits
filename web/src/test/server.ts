import { setupServer } from "msw/node";

export const API = "http://api.test";

// Each test registers the handlers it needs with server.use().
export const server = setupServer();
