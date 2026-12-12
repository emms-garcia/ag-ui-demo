import { act } from "@testing-library/react";

type ChatError = {
  error: Error;
  code: string;
  context: Record<string, unknown>;
};
type ChatProps = { onError?: (event: ChatError) => void };

let reportError: ChatProps["onError"];

// A stand-in for CopilotChat. It renders nothing and keeps the onError it got, so a test can make a run fail.
export function FakeChat({ onError }: ChatProps) {
  reportError = onError;
  return null;
}

export function failRun() {
  // The shape CopilotKit gives a run that the agent ended with an error.
  const context = { agentId: "tasks", phase: "live" };
  act(() =>
    reportError?.({
      error: new Error("Groq rate limit"),
      code: "agent_run_error_event",
      context,
    }),
  );
}

// Errors such as failing to load the runtime's info come without an agent.
export function failToLoad() {
  act(() =>
    reportError?.({
      error: new Error("Failed to fetch"),
      code: "runtime_info_fetch_failed",
      context: {},
    }),
  );
}
