import { afterEach, describe, expect, it, vi } from "vitest";

async function loadApiUrl() {
  vi.resetModules();
  return (await import("./api-url")).apiUrl;
}

describe("apiUrl", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("defaults to the local API", async () => {
    vi.stubEnv("API_URL", undefined);
    expect(await loadApiUrl()).toBe("http://localhost:8010");
  });

  it("drops trailing slashes", async () => {
    vi.stubEnv("API_URL", "https://api.example.com//");
    expect(await loadApiUrl()).toBe("https://api.example.com");
  });
});
