import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sleepingApi } from "../test/fake-api";
import { WakeUp } from "./wake-up";

describe("WakeUp", () => {
  let api: ReturnType<typeof sleepingApi>;
  const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));

  beforeEach(() => {
    vi.useFakeTimers();
    api = sleepingApi();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("asks the API whether it's up", () => {
    render(<WakeUp>la app</WakeUp>);
    expect(api.fetch).toHaveBeenCalledWith("/api/health", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it("waits a second before showing the notice, so it doesn't flash when the API answers quickly", async () => {
    render(<WakeUp>la app</WakeUp>);
    await wait(999);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("sends one request at a time while the API wakes up", async () => {
    render(<WakeUp>la app</WakeUp>);
    await wait(60 * 1000);
    expect(api.fetch).toHaveBeenCalledTimes(1);
  });

  it("asks again 3 seconds after a request is dropped", async () => {
    render(<WakeUp>la app</WakeUp>);
    await act(async () => api.dropRequests());
    await wait(2999);
    expect(api.fetch).toHaveBeenCalledTimes(1);
    await wait(1);
    expect(api.fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps waiting until 2 minutes have passed", async () => {
    render(<WakeUp>la app</WakeUp>);
    await wait(2 * 60 * 1000 - 1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the app behind it out of reach until the API answers", async () => {
    render(<WakeUp>la app</WakeUp>);
    expect(screen.getByText("la app")).toHaveAttribute("inert");
    await act(async () => api.wake());
    expect(screen.getByText("la app")).not.toHaveAttribute("inert");
  });

  it("keeps waiting when Render answers with its loading page", async () => {
    render(<WakeUp>la app</WakeUp>);
    await act(async () => api.answerWithALoadingPage());
    expect(screen.getByText("la app")).toHaveAttribute("inert");
    await wait(3000);
    expect(api.fetch).toHaveBeenCalledTimes(2);
  });

  it("stops asking when it's taken off the page", () => {
    const { unmount } = render(<WakeUp>la app</WakeUp>);
    unmount();
    expect(api.fetch.mock.calls[0][1]?.signal?.aborted).toBe(true);
  });

  it("shows the notice right away when retrying", async () => {
    render(<WakeUp>la app</WakeUp>);
    await wait(2 * 60 * 1000);
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(screen.getByRole("status")).toHaveTextContent("Despertando la app…");
  });
});
