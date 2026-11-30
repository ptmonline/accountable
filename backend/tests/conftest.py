"""Every test gets a fresh temporary database, today fixed at 27 November 2026, and a TestClient."""

from datetime import date

import pytest
from fastapi.testclient import TestClient

from backend import db

TODAY = date(2026, 11, 27)


@pytest.fixture(autouse=True)
def fresh_database(tmp_path, monkeypatch):
    monkeypatch.setenv("ACCOUNTABLE_DB", str(tmp_path / "test.db"))
    monkeypatch.setenv("ACCOUNTABLE_TODAY", TODAY.isoformat())
    db.create_all()
    yield
    db.dispose_engines()


@pytest.fixture
def conn():
    """A connection in one transaction, committed when the test ends."""
    with db.transaction() as connection:
        yield connection


@pytest.fixture
def client():
    from backend.main import app

    return TestClient(app)
