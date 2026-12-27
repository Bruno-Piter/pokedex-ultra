import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

const HOOK = "https://hook.test/deploy";
const call = (authorization?: string) =>
  GET(new Request("https://app.test/api/cron/champions", { headers: authorization ? { authorization } : {} }));

describe("GET /api/cron/champions", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "test-secret");
    vi.stubEnv("DEPLOY_HOOK_URL", HOOK);
    vi.stubGlobal("fetch", fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 201 })));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("asks for a deploy when Vercel calls it", async () => {
    expect((await call("Bearer test-secret")).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(HOOK, { method: "POST" });
  });

  it("refuses everyone else", async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer other")).status).toBe(401);
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(401);
    expect((await call("Bearer undefined")).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a missing or broken hook", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    expect((await call("Bearer test-secret")).status).toBe(502);
    vi.stubEnv("DEPLOY_HOOK_URL", "");
    expect((await call("Bearer test-secret")).status).toBe(500);
  });
});
