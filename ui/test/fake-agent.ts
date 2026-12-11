import { cleanup } from "@testing-library/react";
import { useEffect, useReducer } from "react";
import { vi } from "vitest";

export type Task = { id: number; title: string; done: boolean };

type Listener = () => void;
const listeners = new Set<Listener>();

// A stand-in for the agent behind useAgent: setting its state re-renders whoever uses it.
export const agent = {
  state: { tasks: [] as Task[] },
  setState(state: { tasks: Task[] }) {
    agent.state = state;
    listeners.forEach((listener) => listener());
  },
};

export function useFakeAgent() {
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    listeners.add(rerender);
    return () => {
      listeners.delete(rerender);
    };
  }, []);
  return { agent };
}

export function respondWith(body: unknown) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ json: () => Promise.resolve(body) }));
}

export function resetAgent() {
  agent.state = { tasks: [] };
  respondWith([]);
}

export { cleanup };
