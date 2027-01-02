# chem-api (fase 7, opcional)

Backend científico opcional do Atomica. O app é completo sem ele; este
serviço existe para cálculo pesado (RDKit completo, ASE/pymatgen, jobs
longos) atrás de feature flag no cliente.

## Rodar

```bash
cd services/chem-api
python -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
# opcional, para /validate funcionar de verdade:
pip install rdkit
uvicorn app.main:app --reload --port 8000
```

## Endpoints

- `GET /health` — estado e se o RDKit está presente.
- `POST /validate` — SMILES → InChIKey, massa exata, fórmula, com
  proveniência. Sem RDKit instalado, responde 503 com o motivo.
- `POST /jobs` / `GET /jobs/{id}` — registro de jobs com hash do input
  (cache e reprodutibilidade). Fila em memória neste scaffold; o passo
  seguinte documentado é Postgres + fila de jobs com limites e artefatos.

## Testes

```bash
pip install httpx pytest
pytest services/chem-api/tests
```
