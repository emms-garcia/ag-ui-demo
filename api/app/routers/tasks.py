from fastapi import APIRouter, Depends, HTTPException

from app.database import Task, get_session
from app.schemas import TaskIn, TaskOut, TaskUpdate
from app.tasks import users_task, users_tasks
from app.users import current_user_id

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("")
def list_tasks(user_id: int = Depends(current_user_id)) -> list[TaskOut]:
    """List the user's tasks, oldest first."""
    return users_tasks(user_id)


@router.post("", status_code=201)
def add_task(task_in: TaskIn, user_id: int = Depends(current_user_id)) -> TaskOut:
    """Add a task from the list."""
    with get_session() as session:
        task = Task(user_id=user_id, title=task_in.title)
        session.add(task)
        session.commit()
        return TaskOut.model_validate(task)


@router.patch("/{task_id}")
def complete_task(task_id: int, _: TaskUpdate, user_id: int = Depends(current_user_id)) -> TaskOut:
    """Complete a task from the list."""
    with get_session() as session:
        task = users_task(session, user_id, task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="No existe la tarea.")
        task.done = True
        session.commit()
        return TaskOut.model_validate(task)


@router.delete("/{task_id}", status_code=204)
def delete_task(task_id: int, user_id: int = Depends(current_user_id)) -> None:
    """Delete a task from the list."""
    with get_session() as session:
        task = users_task(session, user_id, task_id)
        if task is None:
            raise HTTPException(status_code=404, detail="No existe la tarea.")
        session.delete(task)
        session.commit()
