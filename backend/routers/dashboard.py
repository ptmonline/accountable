from fastapi import APIRouter

from backend import db
from backend.services import dashboard as service

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
def get_dashboard():
    with db.transaction() as conn:
        return service.dashboard(conn)
