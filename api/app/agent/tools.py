import json
from datetime import UTC, datetime

from langchain_core.tools import tool

from app.database import Task, get_session
from app.tasks import users_task, users_tasks
from app.users import current_user_id


@tool
def list_tasks() -> str:
    """List the user's tasks with their ids and whether they are done."""
    return json.dumps([task.model_dump() for task in users_tasks(current_user_id())], ensure_ascii=False)


@tool
def add_task(title: str) -> str:
    """Add a task with the given title."""
    with get_session() as session:
        task = Task(user_id=current_user_id(), title=title, created_at=datetime.now(UTC))
        session.add(task)
        session.commit()
        return f"Se agregó la tarea {task.id}: {task.title}"


@tool
def complete_task(task_id: int) -> str:
    """Mark the task with the given id as done."""
    with get_session() as session:
        task = users_task(session, current_user_id(), task_id)
        if task is None:
            return f"No existe la tarea {task_id}."
        days_open = (datetime.now(UTC) - task.created_at).days
        task.done = True
        session.commit()
        return f"Se completó '{task.title}'. Estuvo abierta {days_open} días."


@tool
def delete_task(task_id: int) -> str:
    """Delete the task with the given id."""
    with get_session() as session:
        task = users_task(session, current_user_id(), task_id)
        if task is None:
            return f"No existe la tarea {task_id}."
        session.delete(task)
        session.commit()
        return f"Se borró '{task.title}'."


TOOLS = [list_tasks, add_task, complete_task, delete_task]
