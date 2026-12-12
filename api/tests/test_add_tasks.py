from fastapi.testclient import TestClient
from pytest_bdd import parsers, scenarios, when

scenarios("add-tasks.feature")


@when(parsers.parse('intento agregar "{title}" desde la lista'))
def try_to_add_from_the_list(client: TestClient, title: str) -> None:
    client.post("/tasks", json={"title": title})
