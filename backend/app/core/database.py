from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from typing import Iterator, Annotated

from app.core.config.settings import settings


engine = create_engine(settings.db.url)

SessionLocal = sessionmaker(engine)

def get_db() -> Iterator[Session]:
    with SessionLocal() as session:
        yield session

SessionDep = Annotated[Session, Depends(get_db)]