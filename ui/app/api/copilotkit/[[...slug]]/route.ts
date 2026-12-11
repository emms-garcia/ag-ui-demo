import { HttpAgent } from "@ag-ui/client";
import { CopilotRuntime, createCopilotRuntimeHandler } from "@copilotkit/runtime/v2";

const apiUrl = (process.env.API_URL ?? "http://localhost:8010").replace(/\/+$/, "");

const runtime = new CopilotRuntime({
  agents: { tasks: new HttpAgent({ url: `${apiUrl}/agent` }) },
});

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit" });

export const GET = handler;
export const POST = handler;
