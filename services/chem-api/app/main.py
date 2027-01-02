"""Atomica chem-api (phase 7): optional scientific backend.

Everything that can run locally runs locally. This service exists only
for heavy computation (full RDKit, ASE/pymatgen, long jobs) behind a
feature flag on the client. Without the scientific stack installed,
endpoints answer 503 with the reason instead of pretending.
"""
from __future__ import annotations

import hashlib
import json
import time
import uuid
from typing import Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

app = FastAPI(title="Atomica chem-api", version="0.1.0")

try:
    from rdkit import Chem
    from rdkit.Chem import Descriptors, rdMolDescriptors

    HAS_RDKIT = True
except ImportError:  # pragma: no cover - depends on environment
    HAS_RDKIT = False

# In-memory job registry for the scaffold; Postgres-backed queue is the
# documented next step (docs/migracao.md, phase 7).
JOBS: dict[str, dict[str, Any]] = {}


class ValidateRequest(BaseModel):
    smiles: str


class JobRequest(BaseModel):
    kind: str
    payload: dict[str, Any]


@app.get("/health")
def health() -> dict[str, Any]:
    return {"status": "ok", "rdkit": HAS_RDKIT, "jobs": len(JOBS)}


@app.post("/validate")
def validate(request: ValidateRequest) -> dict[str, Any]:
    if not HAS_RDKIT:
        raise HTTPException(503, "RDKit não instalado neste serviço.")
    mol = Chem.MolFromSmiles(request.smiles)
    if mol is None:
        raise HTTPException(422, "Estrutura inválida para o RDKit.")
    return {
        "smiles": Chem.MolToSmiles(mol),
        "inchikey": Chem.MolToInchiKey(mol),
        "exact_mass": Descriptors.ExactMolWt(mol),
        "formula": rdMolDescriptors.CalcMolFormula(mol),
        "provenance": {"engine": "rdkit", "kind": "calculated"},
    }


@app.post("/jobs", status_code=202)
def create_job(request: JobRequest) -> dict[str, Any]:
    digest = hashlib.sha256(
        json.dumps(request.model_dump(), sort_keys=True).encode()
    ).hexdigest()
    job_id = uuid.uuid4().hex
    JOBS[job_id] = {
        "id": job_id,
        "kind": request.kind,
        "payload": request.payload,
        "input_hash": digest,
        "status": "queued",
        "created_at": time.time(),
        "result": None,
    }
    return {"id": job_id, "status": "queued", "input_hash": digest}


@app.get("/jobs/{job_id}")
def get_job(job_id: str) -> dict[str, Any]:
    job = JOBS.get(job_id)
    if job is None:
        raise HTTPException(404, "Job não encontrado.")
    return job
