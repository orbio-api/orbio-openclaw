import { afterEach, describe, expect, it, vi } from "vitest";

import { OrbioApiError, OrbioHttpClient } from "../src/http";
import type { OrbioPluginConfig } from "../src/types";

const baseConfig: OrbioPluginConfig = {
  baseUrl: "https://api.orbio.test",
  apiKey: "test-key",
  workspaceId: "ws-1",
  channel: "openclaw",
  sendExecutionContext: true,
  timeoutMs: 2_000,
  maxRequestsPerMinute: 60,
  retryCount: 0,
  retryBackoffMs: 1,
  capabilitiesTtlMs: 60_000,
  userAgent: "orbio-openclaw-test",
};

describe("OrbioHttpClient fail-fast success payload validation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("throws explicit INVALID_JSON_RESPONSE when a 200 success payload is invalid JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("not-json", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new OrbioHttpClient(baseConfig);

    await expect(client.request("GET", "/v1/capabilities")).rejects.toMatchObject({
      status: 200,
      code: "INVALID_JSON_RESPONSE",
    } satisfies Partial<OrbioApiError>);
  });

  it("throws explicit INVALID_JSON_RESPONSE when a 200 success payload is empty", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new OrbioHttpClient(baseConfig);

    await expect(client.request("GET", "/v1/capabilities")).rejects.toMatchObject({
      status: 200,
      code: "INVALID_JSON_RESPONSE",
    } satisfies Partial<OrbioApiError>);
  });

  it("still allows 204 no content responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new OrbioHttpClient(baseConfig);

    await expect(client.request("GET", "/v1/health")).resolves.toEqual({});
  });
});
