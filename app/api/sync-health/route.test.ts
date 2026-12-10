import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A fake database, so the test never writes to the real one.
// It only records what the route tried to save.
const { values, onConflictDoUpdate } = vi.hoisted(() => {
  const onConflictDoUpdate = vi.fn();
  const values = vi.fn(() => ({ onConflictDoUpdate }));
  return { values, onConflictDoUpdate };
});

vi.mock("@/db", () => ({
  db: { insert: () => ({ values }) },
}));

import { POST } from "./route";

const TOKEN = "test-sync-token";

function syncRequest(body: unknown, authorization = `Bearer ${TOKEN}`) {
  return new Request("http://localhost/api/sync-health", {
    method: "POST",
    headers: { authorization, "content-type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("HEALTH_SYNC_TOKEN", TOKEN);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("POST /api/sync-health", () => {
  it("saves the day's energy and rounds the numbers", async () => {
    const response = await POST(
      syncRequest({ date: "2026-11-14", activeKcal: 512.4, basalKcal: 1478.6 }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({ date: "2026-11-14", activeKcal: 512, basalKcal: 1479 }),
    );
    expect(onConflictDoUpdate).toHaveBeenCalled();
  });

  it("returns 401 for a wrong token", async () => {
    const response = await POST(
      syncRequest({ date: "2026-11-14", activeKcal: 1, basalKcal: 1 }, "Bearer wrong"),
    );

    expect(response.status).toBe(401);
    expect(values).not.toHaveBeenCalled();
  });

  it("returns 401 for everyone when no token is set up", async () => {
    vi.stubEnv("HEALTH_SYNC_TOKEN", "");
    const response = await POST(
      syncRequest({ date: "2026-11-14", activeKcal: 1, basalKcal: 1 }, "Bearer undefined"),
    );

    expect(response.status).toBe(401);
  });

  it("returns 400 for a date that doesn't exist", async () => {
    const response = await POST(
      syncRequest({ date: "2026-02-31", activeKcal: 1, basalKcal: 1 }),
    );

    expect(response.status).toBe(400);
    expect(values).not.toHaveBeenCalled();
  });

  it("returns 400 for a date in the wrong format", async () => {
    const response = await POST(
      syncRequest({ date: "14.11.2026", activeKcal: 1, basalKcal: 1 }),
    );

    expect(response.status).toBe(400);
  });

  it("returns 400 when the calories are missing or not numbers", async () => {
    const response = await POST(
      syncRequest({ date: "2026-11-14", activeKcal: "512", basalKcal: null }),
    );

    expect(response.status).toBe(400);
  });

  it("returns 400 for negative calories", async () => {
    const response = await POST(
      syncRequest({ date: "2026-11-14", activeKcal: -50, basalKcal: 1500 }),
    );

    expect(response.status).toBe(400);
    expect(values).not.toHaveBeenCalled();
  });

  it("returns 400 when the body isn't JSON", async () => {
    const response = await POST(syncRequest("not json"));

    expect(response.status).toBe(400);
  });
});
