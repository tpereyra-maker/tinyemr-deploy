from .settings import settings
from .database import engine
from sqlmodel import Session
from .crud import get_user_by_email, create_user

def bootstrap_admin():
    if not settings.ADMIN_EMAIL or not settings.ADMIN_PASSWORD:
        return
    with Session(engine) as session:
        existing = get_user_by_email(session, settings.ADMIN_EMAIL)
        if not existing:
            create_user(session, settings.ADMIN_EMAIL, settings.ADMIN_PASSWORD, name=settings.ADMIN_NAME or "Admin", role="admin")
