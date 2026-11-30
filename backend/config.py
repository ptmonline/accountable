"""Settings, read from environment variables each time they're needed, so tests can change them."""

import os
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DB = "data/accountable.db"


def db_path() -> Path:
    """The SQLite file. ACCOUNTABLE_DB may be absolute or relative to the repo root."""
    path = Path(os.environ.get("ACCOUNTABLE_DB") or DEFAULT_DB)
    if not path.is_absolute():
        path = ROOT / path
    return path


def fixed_today() -> date | None:
    """ACCOUNTABLE_TODAY (YYYY-MM-DD) fixes "today" for the tests."""
    value = os.environ.get("ACCOUNTABLE_TODAY")
    return date.fromisoformat(value) if value else None
