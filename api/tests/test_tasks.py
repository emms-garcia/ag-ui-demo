import asyncio
from dataclasses import dataclass

import pytest
from fastapi.testclient import TestClient
from langchain_core.messages import AIMessage, HumanMessage
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph.state import CompiledStateGraph
from pytest_bdd import given, parsers, scenarios, then, when

from app.agent.graph import build_graph
from tests.scripted_model import ScriptedChatModel, tool_call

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


@given(parsers.parse('I added "{title}" from the list'))
@when(parsers.parse('I add "{title}" from the list'))
def add_from_the_list(client: TestClient, title: str) -> None:
    client.post("/tasks", json={"title": title}).raise_for_status()


@given(parsers.parse('the agent added "{title}"'))
@when(parsers.parse('I ask the agent to add "{title}"'))
def ask_to_add(agent: Agent, title: str) -> None:
    agent.run(tool_call("add_task", title=title))


@when(parsers.parse('I ask the agent to complete "{title}"'))
def ask_to_complete(agent: Agent, client: TestClient, title: str) -> None:
    agent.run(tool_call("complete_task", task_id=task_id(client, title)))


@when(parsers.parse('I ask the agent to delete "{title}"'))
def ask_to_delete(agent: Agent, client: TestClient, title: str) -> None:
    agent.run(tool_call("delete_task", task_id=task_id(client, title)))


@when("I send the agent a message", target_fixture="agent_state")
def send_a_message(agent: Agent) -> dict:
    return agent.run()


@then(parsers.parse('my list shows "{title}"'))
def list_shows(client: TestClient, title: str) -> None:
    assert [task["title"] for task in client.get("/tasks").json()] == [title]


@then(parsers.parse('"{title}" is done'))
def is_done(client: TestClient, title: str) -> None:
    assert next(task["done"] for task in client.get("/tasks").json() if task["title"] == title)


@then("my list is empty")
def list_is_empty(client: TestClient) -> None:
    assert client.get("/tasks").json() == []


@then(parsers.parse('the agent sees "{title}"'))
def agent_sees(agent_state: dict, title: str) -> None:
    assert [task["title"] for task in agent_state["tasks"]] == [title]
