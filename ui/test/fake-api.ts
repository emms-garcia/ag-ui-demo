import { vi } from "vitest";

// What the API's /agent/health answers.
const HEALTHY = { ok: true, json: () => Promise.resolve({ status: "ok", agent: { name: "tasks" } }) };

// A stand-in for the API behind /api/health. While asleep it holds each request, like Render while it wakes the API up.
export function sleepingApi() {
  let awake = false;
  const held: ((response: unknown) => void)[] = [];
  const fetch = vi.fn(
    (_url: string, init?: RequestInit) =>
      new Promise((resolve, reject) => {
        if (awake) return resolve(HEALTHY);
        held.push(resolve);
        // Like the real fetch, an aborted request rejects.
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
      }),
  );
  vi.stubGlobal("fetch", fetch);
  return {
    fetch,
    wake() {
      awake = true;
      held.splice(0).forEach((resolve) => resolve(HEALTHY));
    },
    // Render answers a held request with its loading page.
    answerWithALoadingPage() {
      held.splice(0).forEach((resolve) => resolve({ ok: true, json: () => Promise.reject(new SyntaxError("Not JSON")) }));
    },
    // Something in between gives up on a held request, like a proxy that times out.
    dropRequests() {
      held.splice(0).forEach((resolve) => resolve({ ok: false }));
    },
  };
}
