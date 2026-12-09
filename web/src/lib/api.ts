import { createApiClient } from "@habits/shared";

export const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export const api = createApiClient(API_URL);
