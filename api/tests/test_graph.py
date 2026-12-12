import asyncio

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage, ToolMessage
from langgraph.checkpoint.serde.event_hooks import SerdeEvent, register_serde_event_listener

from app.agent.graph import MAX_HISTORY_TOKENS, build_checkpointer, build_graph, recent
from app.schemas import TaskOut
from tests.fakes import ScriptedChatModel

# The approximate counter gives about one token per four characters, so this is about twice the budget.
LONG = "x" * MAX_HISTORY_TOKENS * 8


def turn(text: str) -> list[BaseMessage]:
    return [
        HumanMessage(text),
        AIMessage("", tool_calls=[{"name": "list_tasks", "args": {}, "id": f"call_{text[:5]}"}]),
        ToolMessage("[]", tool_call_id=f"call_{text[:5]}"),
        AIMessage("Listo."),
    ]


def test_recent_keeps_a_short_conversation():
    messages = turn("hola") + turn("adiós")
    assert recent(messages) == messages


def test_recent_drops_the_oldest_turns_and_starts_at_a_person():
    old, new = turn(LONG), turn("borra la leche")
    assert recent(old + new) == new


def test_recent_sends_the_current_turn_whole_when_it_is_over_the_budget():
    current = [HumanMessage("dime todo"), *turn(LONG)[1:3], AIMessage(LONG)]
    assert recent(turn("hola") + current) == current


def test_recent_sends_everything_when_no_message_is_from_the_person():
    messages = [AIMessage("hola")]
    assert recent(messages) == messages


def test_the_agent_sends_the_model_only_the_recent_history():
    model = ScriptedChatModel()
    model.script(AIMessage("Listo."))
    old, new = turn(LONG), [HumanMessage("borra la leche")]
    asyncio.run(
        build_graph(model, build_checkpointer()).ainvoke({"messages": old + new}, {"configurable": {"thread_id": "t"}})
    )
    assert [type(message) for message in model.received] == [SystemMessage, HumanMessage]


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
