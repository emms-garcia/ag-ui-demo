import asyncio
from dataclasses import dataclass
from typing import Any

from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage
from langchain_core.outputs import ChatResult
from langgraph.graph.state import CompiledStateGraph
from pydantic import Field


class ScriptedChatModel(GenericFakeChatModel):
    """Reply with the scripted messages in order, whatever the conversation."""

    messages: Any = iter(())
    # What the model got on its last call.
    received: list[BaseMessage] = Field(default_factory=list)

    def bind_tools(self, tools: Any, **kwargs: Any) -> "ScriptedChatModel":
        return self

    def _generate(self, messages: list[BaseMessage], *args: Any, **kwargs: Any) -> ChatResult:
        self.received = messages
        return super()._generate(messages, *args, **kwargs)

    def script(self, *messages: AIMessage) -> None:
        self.messages = iter(messages)


def tool_call(name: str, **args: Any) -> AIMessage:
    """Return a model reply that calls one tool."""
    return AIMessage("", tool_calls=[{"name": name, "args": args, "id": f"call_{name}"}])


@dataclass
class Agent:
    """The task agent's graph, run with a scripted model."""

    model: ScriptedChatModel
    graph: CompiledStateGraph

    def run(self, *replies: AIMessage) -> dict:
        self.model.script(*replies, AIMessage("Done."))
        message = {"messages": [HumanMessage("Do it")]}
        return asyncio.run(self.graph.ainvoke(message, {"configurable": {"thread_id": "test"}}))
