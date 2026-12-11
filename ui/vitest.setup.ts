import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

vi.mock("@copilotkit/react-core/v2", async () => {
  const { useFakeAgent } = await import("./test/fake-agent");
  return { useAgent: useFakeAgent };
});
