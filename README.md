# SKILLNEX
**From Campus Talent to Industry Impact**

SKILLNEX is an AI-powered platform bridging academic institutions and industry. Companies submit informal real-world problems, the AI engine converts them into structured project briefs, and a semantic matching engine recommends students based on their previous projects and skills.

## Feature Scope

| Status | Features |
| :--- | :--- |
| **Working** | AI Industry Problem Structuring (`gemini-2.5-flash` + Pydantic + regex PII masking), Student Portfolio API, Semantic Candidate Matching (`all-MiniLM-L6-v2` + tier-aware cosine similarity), Automated `pytest` Suite |
| **Simulated (UI Preview)** | Project evaluation & solution comparison, talent discovery filters, company invitation & notification preview |
| **Planned (Future Scope)** | Secure AI-based skill assessment & proctoring, competitive project development arena, real-time collaboration workspace, advanced team formation, research-to-product marketplace, cross-institution collaboration, AI career roadmap |

## Tech Stack
- **Backend:** Python, FastAPI, Pydantic, Google Gemini API (`gemini-2.5-flash`), Sentence Transformers (`all-MiniLM-L6-v2`)
- **Frontend:** React.js, Tailwind CSS *(Member 3)*
- **Data:** JSON PoC dataset at `data/processed/students.json` *(Member 2)*
- **Testing:** `pytest` + FastAPI `TestClient`

## Project Structure

```text
SkillNex/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   │   └── schemas.py
│   │   ├── services/
│   │   │   ├── ai_structurer.py
│   │   │   └── matcher.py
│   │   └── main.py
│   ├── tests/
│   │   └── test_api.py
│   ├── .env.example
│   └── requirements.txt
├── data/
│   ├── processed/
│   │   └── students.json
│   └── raw/
├── docs/
├── frontend/
├── .gitignore
└── README.md
```

## Local Backend Setup

```powershell
cd D:\SkillNex
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt

# Copy backend/.env.example to backend/.env and add your GEMINI_API_KEY
cd backend
python -m uvicorn app.main:app --reload
```

### API Endpoints
- **Swagger UI:** `http://127.0.0.1:8000/docs`
- **Health Check:** `GET /health`
- **Problem Structuring:** `POST /api/problems/structure`
- **Student Profiles:** `GET /api/students`
- **Candidate Matching:** `POST /api/match`

## Running Tests

```powershell
cd D:\SkillNex\backend
python -m pytest -v
```

## Team & Branches
- **Member 1 — Saurabh Mishra (Team Lead / AI & Backend):** `feat/backend-ai`
- **Member 2 — Protyay Chatterjee (Data & Content):** `feat/data-content`
- **Member 3 — Rounak Sengupta (Frontend & UI/UX):** `feat/frontend-ui`

