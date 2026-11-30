from fastapi import APIRouter

from backend import db
from backend.services import pipeline as service

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])


@router.get("")
def get_pipeline():
    with db.transaction() as conn:
        return service.pipeline(conn)
