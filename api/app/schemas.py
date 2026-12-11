from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints

# The list and the agent follow the same rule. Surrounding spaces don't count.
TaskTitle = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class TaskOut(BaseModel):
    """A task as the webapp and the agent see it."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    done: bool
