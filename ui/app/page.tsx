"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

import { TaskList } from "./task-list";

export default function Home() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" enableInspector={false}>
      <main className="grid h-screen grid-cols-[1fr_1fr]">
        <TaskList />
        <CopilotChat
          agentId="tasks"
          className="h-full border-l"
          labels={{ welcomeMessageText: "Ask me to add, complete or delete tasks." }}
        />
      </main>
    </CopilotKit>
  );
}
