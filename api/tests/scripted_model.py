from typing import Any

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage


class ScriptedChatModel(GenericFakeChatModel):
    """Reply with the scripted messages in order, whatever the conversation."""

    messages: Any = iter(())

    def bind_tools(self, tools: Any, **kwargs: Any) -> "ScriptedChatModel":
        return self

    def script(self, *messages: AIMessage) -> None:
        self.messages = iter(messages)


def tool_call(name: str, **args: Any) -> AIMessage:
    """Return a model reply that calls one tool."""
    return AIMessage("", tool_calls=[{"name": name, "args": args, "id": f"call_{name}"}])
