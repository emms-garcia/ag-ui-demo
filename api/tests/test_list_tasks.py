import json

from langchain_core.messages import ToolMessage
from pytest_bdd import parsers, scenarios, then, when

from tests.fakes import Agent, tool_call

scenarios("list-tasks.feature")


@when("le mando un mensaje al agente", target_fixture="agent_state")
def send_a_message(agent: Agent) -> dict:
    return agent.run(tool_call("list_tasks"))


@then(parsers.parse('el agente ve "{title}"'))
def agent_sees(agent_state: dict, title: str) -> None:
    listed = next(message for message in agent_state["messages"] if isinstance(message, ToolMessage))
    assert [task["title"] for task in json.loads(listed.content)] == [title]
