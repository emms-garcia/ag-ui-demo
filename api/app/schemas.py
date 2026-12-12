from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

# The list and the agent follow the same rule. Surrounding spaces don't count.
TaskTitle = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class TaskOut(BaseModel):
    """A task as the webapp and the agent see it."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    done: bool


class TaskIn(BaseModel):
    """A task added from the list."""

    title: TaskTitle


class TaskUpdate(BaseModel):
    """A change to a task from the list."""

    # The list can only complete a task, like the agent (specs/product.md).
    done: Literal[True]
