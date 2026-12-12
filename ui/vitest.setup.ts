import { getVitestCucumberConfiguration, setVitestCucumberConfiguration } from "@amiceli/vitest-cucumber";
import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// The scenarios are in Spanish. vitest-cucumber ignores the "# language: es" line, so it needs this too.
setVitestCucumberConfiguration({ ...getVitestCucumberConfiguration(), language: "es" });

vi.mock("@copilotkit/react-core/v2", async () => {
  const { useFakeAgent } = await import("./test/fake-agent");
  const { FakeChat } = await import("./test/fake-chat");
  return { useAgent: useFakeAgent, CopilotChat: FakeChat };
});
