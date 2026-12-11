from datetime import UTC, datetime

from langchain_core.tools import tool

from app.database import Task, get_session
from app.tasks import users_task
from app.users import current_user_id


@tool
def add_task(title: str) -> str:
    """Add a task with the given title."""
    with get_session() as session:
        task = Task(user_id=current_user_id(), title=title, created_at=datetime.now(UTC))
        session.add(task)
        session.commit()
        return f"Added task {task.id}: {task.title}"


@tool
def complete_task(task_id: int) -> str:
    """Mark the task with the given id as done."""
    with get_session() as session:
        task = users_task(session, current_user_id(), task_id)
        if task is None:
            return f"There is no task {task_id}."
        days_open = (datetime.now(UTC) - task.created_at).days
        task.done = True
        session.commit()
        return f"Completed '{task.title}'. It was open for {days_open} days."


@tool
def delete_task(task_id: int) -> str:
    """Delete the task with the given id."""
    with get_session() as session:
        task = users_task(session, current_user_id(), task_id)
        if task is None:
            return f"There is no task {task_id}."
        session.delete(task)
        session.commit()
        return f"Deleted '{task.title}'."


TOOLS = [add_task, complete_task, delete_task]
