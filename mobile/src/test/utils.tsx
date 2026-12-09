import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react-native";
import type { ReactElement } from "react";

type Route = { status?: number; body: unknown };
type Handler = (url: URL, init: RequestInit | undefined) => Route | undefined;

export type FetchMock = jest.Mock<Promise<Response>, [string, RequestInit | undefined]>;

export function mockApi(handler: Handler): FetchMock {
  const fetchMock: FetchMock = jest.fn(async (input, init) => {
    const url = new URL(input);
    const route = handler(url, init);
    if (!route) throw new Error(`Unhandled request: ${init?.method ?? "GET"} ${url}`);

    const status = route.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => route.body,
    } as Response;
  });

  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

const clients: QueryClient[] = [];

export function clearQueryClients() {
  for (const client of clients.splice(0)) client.clear();
}

export async function renderWithClient(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
  clients.push(queryClient);

  const result = await render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
  return { ...result, queryClient };
}
