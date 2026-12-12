import pytest
from fastapi.testclient import TestClient


@pytest.mark.parametrize(
    "title",
    [pytest.param("", id="empty"), pytest.param("   ", id="blank"), pytest.param("a" * 201, id="too-long")],
)
def test_adding_refuses_an_invalid_title(client: TestClient, title: str):
    assert client.post("/tasks", json={"title": title}).status_code == 422
    assert client.get("/tasks").json() == []


def test_adding_trims_the_title(client: TestClient):
    assert client.post("/tasks", json={"title": "  comprar leche  "}).json()["title"] == "comprar leche"
