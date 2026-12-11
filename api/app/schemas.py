from pydantic import BaseModel, ConfigDict


class TaskOut(BaseModel):
    """A task as the webapp and the agent see it."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    done: bool
