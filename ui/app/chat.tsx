"use client";

import { CopilotChat, useAgent } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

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

export function Chat() {
  const [failed, setFailed] = useState(false);
  // No updates: the chat only needs to know when a run starts, not to re-render on every message.
  const { agent } = useAgent({ agentId: "tasks", updates: [] });
  useEffect(() => agent.subscribe({ onRunInitialized: () => setFailed(false) }).unsubscribe, [agent]);
  // CopilotChat also passes on errors that come without an agent, such as failing to load the runtime's info.
  function showRunErrors({ context }: { context?: Record<string, unknown> }) {
    if (context?.agentId === "tasks") setFailed(true);
  }
  return (
    <div className="flex h-full min-h-0 flex-col border-l">
      {failed && (
        <div role="alert" className="flex items-center gap-3 bg-red-50 px-6 py-3 text-sm text-red-800">
          <p className="flex-1">No pude responder. Intenta otra vez.</p>
          <button type="button" aria-label="Cerrar el aviso" onClick={() => setFailed(false)}>
            ✕
          </button>
        </div>
      )}
      {/* Without this, a failed run leaves the chat waiting with no answer. */}
      <CopilotChat agentId="tasks" className="min-h-0 flex-1" labels={CHAT_LABELS} onError={showRunErrors} />
    </div>
  );
}
