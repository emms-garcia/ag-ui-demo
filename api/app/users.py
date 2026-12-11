from sqlalchemy import select

from app.database import User, get_session


def current_user_id() -> int:
    """Return the demo user's id."""
    # The demo has a single seeded user until it gets sign-in.
    with get_session() as session:
        return session.scalars(select(User.id).order_by(User.id).limit(1)).one()
