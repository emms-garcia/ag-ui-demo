"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import "@copilotkit/react-core/v2/styles.css";

import { TaskList } from "./task-list";

// CopilotKit's labels for what the chat shows, in Spanish like the rest of the app.
const CHAT_LABELS = {
  welcomeMessageText: "Pídeme que agregue, complete o borre tareas.",
  chatInputPlaceholder: "Escribe un mensaje...",
  chatDisclaimerText: "La IA puede equivocarse. Verifica la información importante.",
  chatConnectingLabel: "Cargando la conversación",
  reasoningMessageThinkingLabel: "Pensando…",
  chatInputToolbarSendButtonLabel: "Enviar mensaje",
  chatInputToolbarStopButtonLabel: "Detener",
  chatScrollToBottomLabel: "Ir al final",
  assistantMessageToolbarCopyMessageLabel: "Copiar",
  assistantMessageToolbarCopyCodeLabel: "Copiar",
  assistantMessageToolbarCopyCodeCopiedLabel: "Copiado",
  assistantMessageToolbarThumbsUpLabel: "Buena respuesta",
  assistantMessageToolbarThumbsDownLabel: "Mala respuesta",
  assistantMessageToolbarReadAloudLabel: "Leer en voz alta",
  assistantMessageToolbarRegenerateLabel: "Regenerar",
  userMessageToolbarCopyMessageLabel: "Copiar",
  userMessageToolbarEditMessageLabel: "Editar",
};

export default function Home() {
  return (
    <CopilotKit runtimeUrl="/api/copilotkit" enableInspector={false}>
      {/* One row as tall as the screen, so the list and the chat each scroll instead of the page. */}
      <main className="grid h-screen grid-cols-2 grid-rows-1">
        <TaskList />
        <CopilotChat
          agentId="tasks"
          className="h-full min-h-0 border-l"
          labels={CHAT_LABELS}
        />
      </main>
    </CopilotKit>
  );
}
