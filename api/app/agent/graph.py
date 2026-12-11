import json
from typing import TypedDict

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import SystemMessage
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.graph.state import CompiledStateGraph
from langgraph.prebuilt import ToolNode, tools_condition
from sqlalchemy import select

from app.agent.tools import TOOLS
from app.database import Task, get_session
from app.users import current_user_id

PROMPT = """\
You help the user manage their task list. Use the tools to add, complete and delete tasks.
Refer to tasks by their title when talking to the user. Keep your replies short.

The user's tasks, as JSON:
{tasks}
"""


class TaskItem(TypedDict):
    id: int
    title: str
    done: bool


class AgentState(MessagesState):
    tasks: list[TaskItem]


def load_tasks(state: AgentState) -> dict:
    """Load the user's tasks into the state, which the webapp renders."""
    with get_session() as session:
        tasks = session.scalars(select(Task).where(Task.user_id == current_user_id()).order_by(Task.id))
        return {"tasks": [TaskItem(id=task.id, title=task.title, done=task.done) for task in tasks]}


def build_graph(model: BaseChatModel, checkpointer: BaseCheckpointSaver) -> CompiledStateGraph:
    """Build the task agent's graph around the given chat model."""
    model_with_tools = model.bind_tools(TOOLS)

    async def agent(state: AgentState) -> dict:
        system = SystemMessage(PROMPT.format(tasks=json.dumps(state["tasks"])))
        return {"messages": [await model_with_tools.ainvoke([system, *state["messages"]])]}

    graph = StateGraph(AgentState)
    graph.add_node("load_tasks", load_tasks)
    graph.add_node("agent", agent)
    graph.add_node("tools", ToolNode(TOOLS))
    graph.add_edge(START, "load_tasks")
    graph.add_edge("load_tasks", "agent")
    graph.add_conditional_edges("agent", tools_condition)
    # Reload after every tool call so the webapp sees the change.
    graph.add_edge("tools", "load_tasks")
    return graph.compile(checkpointer=checkpointer)
