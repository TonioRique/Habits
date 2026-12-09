import type { FastifyInstance } from "fastify";

// Reference week used across tests: 2024-06-24 is a Monday (week day 1).
export const MONDAY = "2024-06-24";
export const TUESDAY = "2024-06-25";
export const WEDNESDAY = "2024-06-26";

export async function createHabit(
  app: FastifyInstance,
  body: { title: string; weekDays: number[]; startDate?: string },
): Promise<string> {
  const response = await app.inject({
    method: "POST",
    url: "/habits",
    payload: body,
  });

  if (response.statusCode !== 201) {
    throw new Error(`Could not create habit: ${response.body}`);
  }

  return response.json<{ id: string }>().id;
}

export async function toggleHabit(
  app: FastifyInstance,
  id: string,
  date?: string,
) {
  return app.inject({
    method: "PATCH",
    url: `/habits/${id}/toggle`,
    payload: date ? { date } : {},
  });
}
