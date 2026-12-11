from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Task, get_session
from app.schemas import TaskOut


def users_tasks(user_id: int) -> list[TaskOut]:
    """List the user's tasks, oldest first."""
    with get_session() as session:
        tasks = session.scalars(select(Task).where(Task.user_id == user_id).order_by(Task.id))
        return [TaskOut.model_validate(task) for task in tasks]


def users_task(session: Session, user_id: int, task_id: int) -> Task | None:
    """Return the user's task with the given id, or None when it doesn't exist or isn't theirs."""
    task = session.get(Task, task_id)
    return task if task is not None and task.user_id == user_id else None
