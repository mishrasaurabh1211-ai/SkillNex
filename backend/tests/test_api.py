from fastapi.testclient import TestClient
from app.main import app
from app.services.ai_structurer import mask_sensitive_info

client = TestClient(app)


def test_health_check():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_mask_sensitive_info():
    sample = "Contact alice@example.com or 555-123-4567 with key sk-1234567890abcdefghij."
    masked, redacted = mask_sensitive_info(sample)
    assert "alice@example.com" not in masked
    assert "555-123-4567" not in masked
    assert "sk-1234567890abcdefghij" not in masked
    assert "[REDACTED_EMAIL]" in masked
    assert "[REDACTED_PHONE]" in masked
    assert "[REDACTED_SECRET_TOKEN]" in masked
    assert len(redacted) == 3


def test_get_students():
    res = client.get("/api/students")
    assert res.status_code == 200
    data = res.json()
    assert "students" in data
    assert len(data["students"]) >= 3


def test_match_candidates_ranking():
    payload = {
        "problem_statement": "Automated customer complaint classification, sentiment analysis, and urgency prediction for weekly email tickets.",
        "required_skills": ["Python", "NLP", "PyTorch", "Scikit-learn"],
        "top_k": 3,
    }
    res = client.post("/api/match", json=payload)
    assert res.status_code == 200
    matches = res.json()["matches"]
    assert len(matches) == 3
    # Aarav Sen (STU-001) has the NLP/support-ticket project and should rank #1
    assert matches[0]["student_id"] == "STU-001"
    assert matches[0]["match_score"] > matches[1]["match_score"]
    assert "NLP" in matches[0]["matched_skills"]
