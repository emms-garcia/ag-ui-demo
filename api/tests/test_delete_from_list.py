from collections.abc import Callable

from fastapi.testclient import TestClient
from pytest_bdd import parsers, scenarios, when

scenarios("delete-from-list.feature")


@when(parsers.parse('borro "{title}" desde la lista'))
def delete_from_the_list(client: TestClient, task_id: Callable[[str], int], title: str) -> None:
    client.delete(f"/tasks/{task_id(title)}").raise_for_status()
