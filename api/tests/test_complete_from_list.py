from collections.abc import Callable

from fastapi.testclient import TestClient
from pytest_bdd import parsers, scenarios, when

scenarios("complete-from-list.feature")


@when(parsers.parse('completo "{title}" desde la lista'))
def complete_from_the_list(client: TestClient, task_id: Callable[[str], int], title: str) -> None:
    client.patch(f"/tasks/{task_id(title)}", json={"done": True}).raise_for_status()
