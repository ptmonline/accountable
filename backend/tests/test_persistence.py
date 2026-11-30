from fastapi.testclient import TestClient

from backend import config, db
from backend.main import app


def test_a_change_survives_closing_and_reopening_the_database(client):
    created = client.post("/api/organizations", json={"name": "Survivor Ltd"}).json()
    db.dispose_engines()  # close every connection, as a restart would
    got = client.get(f"/api/organizations/{created['id']}")
    assert got.status_code == 200 and got.json()["name"] == "Survivor Ltd"


def test_a_new_database_is_seeded_on_start_up(tmp_path, monkeypatch):
    path = tmp_path / "fresh" / "accountable.db"
    monkeypatch.setenv("ACCOUNTABLE_DB", str(path))
    assert not path.exists()
    with TestClient(app) as client:  # runs start-up
        assert len(client.get("/api/organizations").json()) >= 10
        org = client.post("/api/organizations", json={"name": "Kept on restart"}).json()
    assert config.db_path() == path and path.exists()
    db.dispose_engines()
    with TestClient(app) as client:  # an existing database isn't reseeded
        names = [o["name"] for o in client.get("/api/organizations").json()]
        assert "Kept on restart" in names and org["id"]


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}
