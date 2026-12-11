import json
from collections.abc import Iterator

import pytest
from langchain_core.tools import BaseTool
from sqlalchemy import delete

from app.agent.tools import add_task, complete_task, delete_task, list_tasks
from app.database import Task, User, get_session

TOOLS = [pytest.param(complete_task, id="complete"), pytest.param(delete_task, id="delete")]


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


@pytest.mark.parametrize(
    "title",
    [pytest.param("   ", id="blank"), pytest.param("a" * 201, id="too-long")],
)
def test_add_task_refuses_an_invalid_title(title: str):
    assert add_task.invoke({"title": title}).startswith("No se agregó la tarea.")
    assert list_tasks.invoke({}) == "[]"


def test_add_task_trims_the_title():
    add_task.invoke({"title": "  comprar leche  "})
    assert [task["title"] for task in json.loads(list_tasks.invoke({}))] == ["comprar leche"]


def test_list_tasks_leaves_out_another_users_tasks(others_task_id: int):
    assert list_tasks.invoke({}) == "[]"


@pytest.mark.parametrize("tool", TOOLS)
def test_a_missing_task_is_an_answer(tool: BaseTool):
    assert tool.invoke({"task_id": 999}) == "No existe la tarea 999."


@pytest.mark.parametrize("tool", TOOLS)
def test_another_users_task_is_left_alone(tool: BaseTool, others_task_id: int):
    assert tool.invoke({"task_id": others_task_id}) == f"No existe la tarea {others_task_id}."
    with get_session() as session:
        task = session.get(Task, others_task_id)
        assert task is not None
        assert not task.done
