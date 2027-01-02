from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app.models.schemas import ProblemInput, StructuredProjectBrief
from app.services.ai_structurer import structure_problem
from app.services.matcher import load_students, match_candidates

app = FastAPI(title="SKILLNEX API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatchRequest(BaseModel):
    problem_statement: str = Field(..., min_length=10)
    required_skills: list[str] = Field(default_factory=list)
    top_k: int = Field(default=5, ge=1, le=20)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "SKILLNEX Backend"}


@app.post("/api/problems/structure", response_model=StructuredProjectBrief)
def create_structured_brief(payload: ProblemInput):
    try:
        return structure_problem(
            raw_description=payload.raw_description,
            company_name=payload.company_name,
            domain=payload.domain,
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.get("/api/students")
def get_students():
    return {"students": load_students()}


@app.post("/api/match")
def match_students_to_problem(payload: MatchRequest):
    try:
        matches = match_candidates(
            query_text=payload.problem_statement,
            required_skills=payload.required_skills,
            top_k=payload.top_k,
        )
        return {"matches": matches}
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
