from sqlmodel import SQLModel, create_engine
from .settings import settings

connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, echo=False, connect_args=connect_args)

def init_db():
    from . import models  # noqa
    SQLModel.metadata.create_all(engine)
