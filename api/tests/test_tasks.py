import asyncio
import json
from dataclasses import dataclass

import pytest
from fastapi.testclient import TestClient
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph.state import CompiledStateGraph
from pytest_bdd import given, parsers, scenarios, then, when

from app.agent.graph import build_graph
from tests.fakes import ScriptedChatModel, tool_call

scenarios("tasks.feature")


@dataclass
class Agent:
    model: ScriptedChatModel
    graph: CompiledStateGraph

    def run(self, *replies: AIMessage) -> dict:
        self.model.script(*replies, AIMessage("Done."))
        message = {"messages": [HumanMessage("Do it")]}
        return asyncio.run(self.graph.ainvoke(message, {"configurable": {"thread_id": "test"}}))


@pytest.fixture
def agent() -> Agent:
    model = ScriptedChatModel()
    return Agent(model, build_graph(model, InMemorySaver()))


def task_id(client: TestClient, title: str) -> int:
    return next(task["id"] for task in client.get("/tasks").json() if task["title"] == title)


@given(parsers.parse('que agregué "{title}" desde la lista'))
@when(parsers.parse('agrego "{title}" desde la lista'))
def add_from_the_list(client: TestClient, title: str) -> None:
    client.post("/tasks", json={"title": title}).raise_for_status()


@when(parsers.parse('intento agregar "{title}" desde la lista'))
def try_to_add_from_the_list(client: TestClient, title: str) -> None:
    client.post("/tasks", json={"title": title})


@given(parsers.parse('que el agente agregó "{title}"'))
@when(parsers.parse('le pido al agente que agregue "{title}"'))
def ask_to_add(agent: Agent, title: str) -> None:
    agent.run(tool_call("add_task", title=title))


@when(parsers.parse('le pido al agente que complete "{title}"'))
def ask_to_complete(agent: Agent, client: TestClient, title: str) -> None:
    agent.run(tool_call("complete_task", task_id=task_id(client, title)))


@when(parsers.parse('le pido al agente que borre "{title}"'))
def ask_to_delete(agent: Agent, client: TestClient, title: str) -> None:
    agent.run(tool_call("delete_task", task_id=task_id(client, title)))


@when("le mando un mensaje al agente", target_fixture="agent_state")
def send_a_message(agent: Agent) -> dict:
    return agent.run(tool_call("list_tasks"))


@then(parsers.parse('mi lista muestra "{title}"'))
def list_shows(client: TestClient, title: str) -> None:
    assert [task["title"] for task in client.get("/tasks").json()] == [title]


@then(parsers.parse('"{title}" está hecha'))
def is_done(client: TestClient, title: str) -> None:
    assert next(task["done"] for task in client.get("/tasks").json() if task["title"] == title)


@then("mi lista está vacía")
def list_is_empty(client: TestClient) -> None:
    assert client.get("/tasks").json() == []


@then(parsers.parse('el agente ve "{title}"'))
def agent_sees(agent_state: dict, title: str) -> None:
    listed = next(message for message in agent_state["messages"] if isinstance(message, ToolMessage))
    assert [task["title"] for task in json.loads(listed.content)] == [title]
