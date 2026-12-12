from collections.abc import Callable

from fastapi.testclient import TestClient
from pytest_bdd import parsers, scenarios, then, when

from tests.fakes import Agent, tool_call

scenarios("complete-tasks.feature")


@when(parsers.parse('completo "{title}" desde la lista'))
def complete_from_the_list(client: TestClient, task_id: Callable[[str], int], title: str) -> None:
    client.patch(f"/tasks/{task_id(title)}", json={"done": True}).raise_for_status()


@when(parsers.parse('le pido al agente que complete "{title}"'))
def ask_to_complete(agent: Agent, task_id: Callable[[str], int], title: str) -> None:
    agent.run(tool_call("complete_task", task_id=task_id(title)))


@then(parsers.parse('"{title}" está hecha'))
def is_done(client: TestClient, title: str) -> None:
    assert next(task["done"] for task in client.get("/tasks").json() if task["title"] == title)
