"""Fill in and require created_at on tasks.

Revision ID: 0002
Revises: 0001
"""

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Tasks added from the list were saved without it, and when they were created is unknown.
    op.execute("UPDATE tasks SET created_at = now() WHERE created_at IS NULL")
    op.alter_column("tasks", "created_at", nullable=False, server_default=sa.func.now())


def downgrade() -> None:
    op.alter_column("tasks", "created_at", nullable=True, server_default=None)
