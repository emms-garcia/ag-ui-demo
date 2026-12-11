import { act } from "@testing-library/react";
import { useEffect, useReducer } from "react";
import { vi } from "vitest";

import type { Task } from "../app/task-list";

type Listener = () => void;
const listeners = new Set<Listener>();

type Subscriber = { onRunInitialized?: () => void };
const subscribers = new Set<Subscriber>();

type State = { tasks?: Task[] };

// A stand-in for the agent behind useAgent. Setting its state re-renders the components that use it.
export const agent = {
  // CopilotKit's agent also starts with an empty state.
  state: {} as State,
  setState(state: State) {
    agent.state = state;
    listeners.forEach((listener) => listener());
  },
  subscribe(subscriber: Subscriber) {
    subscribers.add(subscriber);
    return { unsubscribe: () => subscribers.delete(subscriber) };
  },
};

// What CopilotKit's agent tells its subscribers when the person sends a message.
export function startRun() {
  act(() => subscribers.forEach((subscriber) => subscriber.onRunInitialized?.()));
}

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
  agent.state = {};
  respondWith([]);
}
