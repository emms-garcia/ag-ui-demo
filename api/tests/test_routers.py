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


def test_completing_a_missing_task_is_not_found(client: TestClient):
    assert client.patch("/tasks/999", json={"done": True}).status_code == 404


def test_completing_refuses_to_undo(client: TestClient):
    task = client.post("/tasks", json={"title": "comprar leche"}).json()
    assert client.patch(f"/tasks/{task['id']}", json={"done": False}).status_code == 422


def test_completing_a_done_task_keeps_it_done(client: TestClient):
    task = client.post("/tasks", json={"title": "comprar leche"}).json()
    client.patch(f"/tasks/{task['id']}", json={"done": True})
    assert client.patch(f"/tasks/{task['id']}", json={"done": True}).json()["done"] is True


def test_completing_another_users_task_is_not_found(client: TestClient, others_task_id: int):
    assert client.patch(f"/tasks/{others_task_id}", json={"done": True}).status_code == 404


def test_deleting_a_missing_task_is_not_found(client: TestClient):
    assert client.delete("/tasks/999").status_code == 404


def test_deleting_another_users_task_is_not_found(client: TestClient, others_task_id: int):
    assert client.delete(f"/tasks/{others_task_id}").status_code == 404
