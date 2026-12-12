from collections.abc import Callable, Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from pytest_bdd import given, parsers, then, when
from sqlalchemy import delete

from app.agent.graph import build_checkpointer, build_graph
from app.database import Task, User, get_session
from app.main import app
from tests.fakes import Agent, ScriptedChatModel, tool_call

# Scenarios not built yet are tagged @wip. The webapp's tests check the @webapp ones.
SKIPPED_TAGS = {"wip": "Not built yet", "webapp": "Checked by the webapp's tests"}


@pytest.fixture(scope="session", autouse=True)
def migrated_database() -> None:
    config = Config(Path(__file__).parents[1] / "alembic.ini")
    # Go down then up. Every run then checks that the migrations reverse cleanly.
    command.downgrade(config, "base")
    command.upgrade(config, "head")


@pytest.fixture(autouse=True)
def empty_task_list() -> None:
    with get_session() as session:
        session.execute(delete(Task))
        session.commit()


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as client:
        yield client


@pytest.fixture
def agent() -> Agent:
    model = ScriptedChatModel()
    return Agent(model, build_graph(model, build_checkpointer()))


@pytest.fixture
def others_task_id() -> Iterator[int]:
    with get_session() as session:
        other = User(name="Someone else")
        session.add(other)
        session.flush()
        task = Task(user_id=other.id, title="their task")
        session.add(task)
        session.commit()
        yield task.id
        session.execute(delete(Task).where(Task.user_id == other.id))
        session.delete(other)
        session.commit()


@pytest.fixture
def task_id(client: TestClient) -> Callable[[str], int]:
    """Look up a task's id by its title."""
    return lambda title: next(task["id"] for task in client.get("/tasks").json() if task["title"] == title)


# Steps that more than one feature uses.
@given(parsers.parse('que agregué "{title}" desde la lista'))
@when(parsers.parse('agrego "{title}" desde la lista'))
def add_from_the_list(client: TestClient, title: str) -> None:
    client.post("/tasks", json={"title": title}).raise_for_status()


@given(parsers.parse('que el agente agregó "{title}"'))
@when(parsers.parse('le pido al agente que agregue "{title}"'))
def ask_to_add(agent: Agent, title: str) -> None:
    agent.run(tool_call("add_task", title=title))


@then("mi lista está vacía")
def list_is_empty(client: TestClient) -> None:
    assert client.get("/tasks").json() == []


@then(parsers.parse('mi lista muestra "{title}"'))
def list_shows(client: TestClient, title: str) -> None:
    assert [task["title"] for task in client.get("/tasks").json()] == [title]


def pytest_bdd_apply_tag(tag: str, function: object) -> bool | None:
    if tag in SKIPPED_TAGS:
        pytest.mark.skip(reason=SKIPPED_TAGS[tag])(function)
        return True
    return None
