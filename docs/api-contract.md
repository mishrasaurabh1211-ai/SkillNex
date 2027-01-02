# SKILLNEX Backend API Contract

**Base URL (local):** `http://127.0.0.1:8000`  
**Swagger UI:** `http://127.0.0.1:8000/docs`

---

## 1. Health Check
- **Endpoint:** `GET /health`
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "SKILLNEX Backend"
}
```

---

## 2. Structure Industry Problem
- **Endpoint:** `POST /api/problems/structure`
- **Request Body:**
```json
{
  "raw_description": "We receive thousands of customer complaints every week via email (support@example.com) and want to automatically classify them, detect sentiment, and predict which tickets need urgent escalation.",
  "company_name": "DemoCorp",
  "domain": "NLP"
}
```
- **Response (`200 OK`):**
```json
{
  "project_title": "string",
  "problem_statement": "string",
  "objectives": ["string"],
  "expected_deliverables": ["string"],
  "required_skills": ["string"],
  "technologies": ["string"],
  "milestones": ["string"],
  "evaluation_criteria": ["string"],
  "clarifying_questions": ["string"],
  "redacted_entities": ["EMAIL (1)"]
}
```

---

## 3. List Students
- **Endpoint:** `GET /api/students`
- **Response (`200 OK`):**
```json
{
  "students": [
    {
      "student_id": "STU-101",
      "name": "Aarav Sen",
      "degree": "M.Sc. Data Science",
      "department": "Data Science",
      "skills": ["Python", "NLP", "PyTorch"],
      "interests": ["Natural Language Processing"],
      "verified": true,
      "projects": [
        {
          "title": "Customer Support Ticket Classifier & Urgency Predictor",
          "description": "string",
          "technologies": ["Python", "Scikit-learn"]
        }
      ]
    }
  ]
}
```

---

## 4. Match Candidates
- **Endpoint:** `POST /api/match`
- **Request Body:**
```json
{
  "problem_statement": "Automated customer complaint classification, sentiment analysis, and urgency prediction for weekly email tickets.",
  "required_skills": ["Python", "NLP", "PyTorch", "Scikit-learn"],
  "top_k": 5
}
```
- **Response (`200 OK`):**
```json
{
  "matches": [
    {
      "student_id": "STU-101",
      "name": "Aarav Sen",
      "degree": "M.Sc. Data Science",
      "skills": ["Python", "NLP", "PyTorch", "Transformers", "Scikit-learn", "FastAPI"],
      "verified": true,
      "match_score": 48.8,
      "matched_skills": ["NLP", "Python", "PyTorch", "Scikit-learn"],
      "explanation": "Strong semantic match (48.8%) with verified skill overlap in NLP, Python, PyTorch, Scikit-learn.",
      "projects": [
        {
          "title": "Customer Support Ticket Classifier & Urgency Predictor",
          "description": "string",
          "technologies": ["Python", "Scikit-learn", "CatBoost", "NLP", "Streamlit"]
        }
      ]
    }
  ]
}
```
