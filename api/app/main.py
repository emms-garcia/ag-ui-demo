import sentry_sdk
from ag_ui_langgraph import LangGraphAgent, add_langgraph_fastapi_endpoint
from fastapi import FastAPI
from langchain_groq import ChatGroq
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import SecretStr

from app.agent.graph import build_graph
from app.config import settings
from app.routers import tasks

# Tests never report to Sentry.
if settings.sentry_dsn:  # pragma: no cover
    sentry_sdk.init(
        dsn=settings.sentry_dsn,
        environment=settings.environment,
        release=settings.render_git_commit or None,
    )

app = FastAPI(title="ag-ui-demo")
app.include_router(tasks.router)

model = ChatGroq(model=settings.groq_model, api_key=SecretStr(settings.groq_api_key))
# Threads live in memory. A restart or a redeploy starts every conversation over.
graph = build_graph(model, InMemorySaver())
add_langgraph_fastapi_endpoint(app, LangGraphAgent(name="tasks", graph=graph), "/agent")
