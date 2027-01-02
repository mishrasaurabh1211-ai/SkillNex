# SkillNex frontend

The React demo covers industry challenge intake, project brief review, and candidate matching with a searchable student portfolio directory. Candidate rows show the backend score, skill overlap, and a project from the student’s portfolio. Secure assessments, team formation, and the collaboration workspace are future features.

## Run with the team backend

Start the FastAPI app on port 8000 from the backend checkout. While PR #1 is open, use its `feat/backend-ai` checkout. Its README covers Python dependencies and the `backend/.env` setup for Gemini.

```sh
cd backend
python -m uvicorn app.main:app --port 8000
```

From the frontend checkout, use Node 22.12 or newer and run these commands in a second terminal.

```sh
cd frontend
npm ci
npm run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). Set `SKILLNEX_API_TARGET` to point the local proxy at a different backend port. A separately hosted build can set `VITE_API_BASE_URL` to the backend origin before building.

## Demo walkthrough

1. Select **Complaint triage** to load the first industry scenario from the Member 2 workbook. It includes a fictional address so the demo can display email masking.
2. Select **Generate brief** to exercise Gemini via the backend. Use **Open sample brief** to preview a prepared brief when provider access is unavailable. The interface labels the prepared brief and its sample redactions.
3. Select **Find matching students** to call the backend matching endpoint. Open a recommended student’s portfolio to inspect their projects.
4. Open **Student portfolios** and search by a name, skill, or project. Profiles come from the backend’s processed Member 2 data.

The first match request may take longer while the backend loads its Sentence Transformer. The frontend sends `raw_description` to `POST /api/problems/structure`, reads `GET /api/students`, and sends the brief’s `problem_statement` and `required_skills` to `POST /api/match`.

`npm run build` type-checks the frontend and creates the production assets in `dist/`.
