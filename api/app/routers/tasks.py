from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select

from app.database import Task, get_session
from app.users import current_user_id

router = APIRouter(prefix="/tasks", tags=["tasks"])


class TaskOut(BaseModel):
    id: int
    title: str
    done: bool


class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)


@router.get("")
def list_tasks(user_id: int = Depends(current_user_id)) -> list[TaskOut]:
    """List the user's tasks, oldest first."""
    with get_session() as session:
        tasks = session.scalars(select(Task).where(Task.user_id == user_id).order_by(Task.id))
        return [TaskOut(id=task.id, title=task.title, done=task.done) for task in tasks]


@router.post("", status_code=201)
def add_task(task_in: TaskIn, user_id: int = Depends(current_user_id)) -> TaskOut:
    """Add a task from the list."""
    with get_session() as session:
        task = Task(user_id=user_id, title=task_in.title)
        session.add(task)
        session.commit()
        return TaskOut(id=task.id, title=task.title, done=task.done)
