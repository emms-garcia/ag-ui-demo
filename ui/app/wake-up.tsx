"use client";

import { type ReactNode, useEffect, useState } from "react";

// The API usually answers right away. Only show the notice when it doesn't, so it doesn't flash.
const SHOW_AFTER_MS = 1000;
const RETRY_AFTER_MS = 3000;
// Render takes about a minute to wake the API up (specs/deployment.md).
const GIVE_UP_AFTER_MS = 2 * 60 * 1000;

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    // An aborted signal doesn't fire "abort" again.
    if (signal.aborted) return resolve();
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

// Asks the API whether it's up, one request at a time, until it answers or the deadline passes.
async function waitForTheApi(signal: AbortSignal) {
  while (!signal.aborted) {
    try {
      const response = await fetch("/api/health", { signal });
      // Render may answer with a loading page while it wakes the API up. Only the API answers with this.
      if (response.ok && (await response.json()).status === "ok") return true;
    } catch {
      // Something in between gave up on the request, the answer wasn't the API's, or the deadline passed. The loop
      // decides which.
    }
    await pause(RETRY_AFTER_MS, signal);
  }
  return false;
}

// Covers the app until the API answers. On Render's free plan it sleeps, and the first request wakes it up.
export function WakeUp({ children }: { children: ReactNode }) {
  // Retrying bumps this, which waits for the API again.
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ attempt: number; awake: boolean } | null>(null);
  const [slowAttempt, setSlowAttempt] = useState(-1);
  const status = result?.attempt !== attempt ? "waking" : result.awake ? "awake" : "failed";

  useEffect(() => {
    const deadline = new AbortController();
    const showTimer = setTimeout(() => setSlowAttempt(attempt), SHOW_AFTER_MS);
    const giveUpTimer = setTimeout(() => deadline.abort(), GIVE_UP_AFTER_MS);
    let stale = false;
    waitForTheApi(deadline.signal).then((awake) => {
      if (!stale) setResult({ attempt, awake });
    });
    return () => {
      stale = true;
      deadline.abort();
      clearTimeout(showTimer);
      clearTimeout(giveUpTimer);
    };
  }, [attempt]);

  return (
    <>
      {/* Nothing behind the notice can be used until the API answers. */}
      {/* isolate keeps the chat's stacked layers, like its input, under the notice. */}
      <div inert={status !== "awake"} className="isolate">
        {children}
      </div>
      {status === "waking" && slowAttempt === attempt && (
        <div className="fixed inset-0 flex items-center justify-center bg-white/90 p-10">
          <p role="status" className="max-w-md text-center text-zinc-600">
            Despertando la app… En el plan gratis de Render la API se duerme, y despertarla tarda hasta un minuto.
          </p>
        </div>
      )}
      {status === "failed" && (
        <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-white/90 p-10">
          <p role="alert" className="text-red-800">
            No pude despertar la app.
          </p>
          <button
            type="button"
            onClick={() => {
              // Show the notice right away, so the app isn't uncovered for a second.
              setSlowAttempt(attempt + 1);
              setAttempt(attempt + 1);
            }}
            className="rounded-lg bg-zinc-900 px-5 py-2 font-medium text-white"
          >
            Reintentar
          </button>
        </div>
      )}
    </>
  );
}
