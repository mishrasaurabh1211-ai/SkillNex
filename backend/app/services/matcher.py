import json
import os
import numpy as np
from sentence_transformers import SentenceTransformer

_MODEL_NAME = "all-MiniLM-L6-v2"
_model: SentenceTransformer | None = None

STUDENTS_PATH = os.path.join(
    os.path.dirname(__file__), "..", "..", "..", "data", "processed", "students.json"
)


def _get_model() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(_MODEL_NAME)
    return _model


def load_students() -> list[dict]:
    with open(STUDENTS_PATH, "r", encoding="utf-8-sig") as f:
        return json.load(f)


def _build_student_text(student: dict) -> str:
    project_texts = " ".join(
        f"{p['title']}. {p['description']} Tech: {', '.join(p.get('technologies', []))}."
        for p in student.get("projects", [])
    )
    return (
        f"Degree: {student.get('degree', '')}. "
        f"Skills: {', '.join(student.get('skills', []))}. "
        f"Interests: {', '.join(student.get('interests', []))}. "
        f"Projects: {project_texts}"
    )


def match_candidates(query_text: str, required_skills: list[str] | None = None, top_k: int = 5) -> list[dict]:
    students = load_students()
    if not students:
        return []

    model = _get_model()
    student_texts = [_build_student_text(s) for s in students]

    query_vec = model.encode([query_text], normalize_embeddings=True)[0]
    student_vecs = model.encode(student_texts, normalize_embeddings=True)

    scores = np.dot(student_vecs, query_vec)
    req_set = {s.lower() for s in (required_skills or [])}

    results = []
    for student, sim_score in zip(students, scores):
        student_skills = student.get("skills", [])
        skill_lookup = {s.lower(): s for s in student_skills}
        overlap = [skill_lookup[k] for k in sorted(skill_lookup.keys() & req_set)] if req_set else []
        match_pct = round(float(max(0.0, min(1.0, sim_score))) * 100, 1)

        if match_pct >= 40.0:
            tier = "Strong"
        elif match_pct >= 20.0:
            tier = "Moderate"
        else:
            tier = "Low"

        if overlap:
            overlap_label = "verified skill overlap" if student.get("verified") else "skill overlap"
            explanation = (
                f"{tier} semantic match ({match_pct}%) with {overlap_label} in "
                f"{', '.join(overlap)}."
            )
        else:
            explanation = f"{tier} semantic match ({match_pct}%) based on project history and domain focus."

        results.append({
            "student_id": student["student_id"],
            "name": student["name"],
            "degree": student["degree"],
            "skills": student_skills,
            "verified": student.get("verified", False),
            "match_score": match_pct,
            "matched_skills": overlap,
            "explanation": explanation,
            "projects": student.get("projects", []),
        })

    results.sort(key=lambda x: x["match_score"], reverse=True)
    return results[:top_k]
