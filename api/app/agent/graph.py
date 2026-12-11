import json

from langchain_core.language_models import BaseChatModel
from langchain_core.messages import SystemMessage
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.graph.state import CompiledStateGraph
from langgraph.prebuilt import ToolNode, tools_condition

from app.agent.tools import TOOLS
from app.schemas import TaskOut
from app.tasks import users_tasks
from app.users import current_user_id

PROMPT = """\
Ayudas al usuario a manejar su lista de tareas. Usa las herramientas para agregar, completar y borrar tareas.
Cuando hables con el usuario, refiérete a las tareas por su título. Responde en español y de forma breve.

Las tareas del usuario, en JSON:
{tasks}
"""


class AgentState(MessagesState):
    tasks: list[TaskOut]


def load_tasks(state: AgentState) -> dict:
    """Load the user's tasks into the state, which the webapp renders."""
    return {"tasks": users_tasks(current_user_id())}


def build_graph(model: BaseChatModel, checkpointer: BaseCheckpointSaver) -> CompiledStateGraph:
    """Build the task agent's graph around the given chat model."""
    model_with_tools = model.bind_tools(TOOLS)

    async def agent(state: AgentState) -> dict:
        system = SystemMessage(PROMPT.format(tasks=json.dumps([task.model_dump() for task in state["tasks"]])))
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
