"""Scaffold tests; require fastapi + httpx (TestClient)."""
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    body = client.get("/health").json()
    assert body["status"] == "ok"
    assert "rdkit" in body


def test_job_lifecycle_and_hash():
    created = client.post("/jobs", json={"kind": "dft", "payload": {"smiles": "O"}})
    assert created.status_code == 202
    job_id = created.json()["id"]
    assert len(created.json()["input_hash"]) == 64
    fetched = client.get(f"/jobs/{job_id}").json()
    assert fetched["status"] == "queued"
    assert client.get("/jobs/inexistente").status_code == 404
