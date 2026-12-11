from alembic import context

from app.database import Base, engine


def run_migrations() -> None:
    """Apply the migrations to the app's database."""
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()


run_migrations()
