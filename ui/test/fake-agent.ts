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

let current: typeof agent = agent;

// CopilotKit hands out a stand-in agent until the runtime connects, then the real one, which starts empty.
export function replaceAgent() {
  const next: typeof agent = {
    ...agent,
    state: {},
    setState(state: State) {
      next.state = state;
      listeners.forEach((listener) => listener());
    },
  };
  act(() => {
    current = next;
    listeners.forEach((listener) => listener());
  });
}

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
  return { agent: current };
}

export function respondWith(body: unknown) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(body) }));
}

// An error status, from the API or from the rewrite that reaches it.
export function failToRespond() {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: () => Promise.resolve({}) }));
}

export function neverRespond() {
  vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
}

export function resetAgent() {
  agent.state = {};
  current = agent;
  respondWith([]);
}
