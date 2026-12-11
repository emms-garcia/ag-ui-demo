from langgraph.checkpoint.serde.event_hooks import SerdeEvent, register_serde_event_listener

from app.agent.graph import build_checkpointer
from app.schemas import TaskOut


def test_the_checkpointer_loads_tasks_back_without_warnings():
    serde = build_checkpointer().serde
    task = TaskOut(id=1, title="comprar leche", done=False)
    # LangGraph reports a type it loads without it being allowed, or one it blocks.
    events: list[SerdeEvent] = []
    unregister = register_serde_event_listener(events.append)
    try:
        loaded = serde.loads_typed(serde.dumps_typed(task))
    finally:
        unregister()
    assert (loaded, events) == (task, [])
