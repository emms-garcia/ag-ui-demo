from collections.abc import Callable

from fastapi.testclient import TestClient
from pytest_bdd import parsers, scenarios, when

from tests.fakes import Agent, tool_call

scenarios("delete-tasks.feature")


@when(parsers.parse('borro "{title}" desde la lista'))
def delete_from_the_list(client: TestClient, task_id: Callable[[str], int], title: str) -> None:
    client.delete(f"/tasks/{task_id(title)}").raise_for_status()


@when(parsers.parse('le pido al agente que borre "{title}"'))
def ask_to_delete(agent: Agent, task_id: Callable[[str], int], title: str) -> None:
    agent.run(tool_call("delete_task", task_id=task_id(title)))
