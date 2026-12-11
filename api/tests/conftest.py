from collections.abc import Iterator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import delete

from app.database import Task, get_session
from app.main import app

# Scenarios not built yet are tagged @wip. The webapp's tests check the @webapp ones.
SKIPPED_TAGS = {"wip": "Not built yet", "webapp": "Checked by the webapp's tests"}


@pytest.fixture(scope="session", autouse=True)
def migrated_database() -> None:
    config = Config(Path(__file__).parents[1] / "alembic.ini")
    # Go down then up. Every run then checks that the migrations reverse cleanly.
    command.downgrade(config, "base")
    command.upgrade(config, "head")


@pytest.fixture(autouse=True)
def empty_task_list() -> None:
    with get_session() as session:
        session.execute(delete(Task))
        session.commit()


@pytest.fixture
def client() -> Iterator[TestClient]:
    with TestClient(app) as client:
        yield client


def pytest_bdd_apply_tag(tag: str, function: object) -> bool | None:
    if tag in SKIPPED_TAGS:
        pytest.mark.skip(reason=SKIPPED_TAGS[tag])(function)
        return True
    return None
