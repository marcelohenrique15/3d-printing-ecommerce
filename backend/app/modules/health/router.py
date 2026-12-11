from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import select, literal
from sqlalchemy.exc import SQLAlchemyError

from app.modules.health.schemas import HealthResponse
from app.shared.tags import Tags
from app.core.database import SessionDep


router = APIRouter()

@router.get(
    "/health", 
    tags=[Tags.health],
    summary="Teste a saúde da aplicação"
)
def get_health(session: SessionDep) -> HealthResponse:
    try:
        session.execute(select(literal(1)))
        return HealthResponse(server="ok", database="ok")

    except SQLAlchemyError:
        return JSONResponse(
            status_code=503,
            content=HealthResponse(server="ok", database="error", detail="Banco de dados indisponível.").model_dump()
        )