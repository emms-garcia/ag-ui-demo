"use client";

import { CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

import { Chat } from "./chat";
import { TaskList } from "./task-list";
import { WakeUp } from "./wake-up";

export default function Home() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" enableInspector={false}>
      <WakeUp>
        {/* One row as tall as the screen, so the list and the chat each scroll instead of the page. */}
        <main className="grid h-screen grid-cols-2 grid-rows-1">
          <TaskList />
          <Chat />
        </main>
      </WakeUp>
    </CopilotKit>
  );
}
