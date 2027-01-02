import os
import re
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.models.schemas import StructuredProjectBrief

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env"))


def mask_sensitive_info(text: str) -> tuple[str, list[str]]:
    """Basic regex-based detection and masking for emails, phone numbers, and API-like tokens."""
    redacted: list[str] = []

    patterns = {
        "EMAIL": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
        "PHONE": r"\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b",
        "SECRET_TOKEN": r"\b(?:sk-|AIza|AQ\.)[A-Za-z0-9_\-\.]{16,}\b",
    }

    masked_text = text
    for label, pattern in patterns.items():
        matches = re.findall(pattern, masked_text)
        if matches:
            redacted.append(f"{label} ({len(matches)})")
            masked_text = re.sub(pattern, f"[REDACTED_{label}]", masked_text)

    return masked_text, redacted


def structure_problem(raw_description: str, company_name: str | None = None, domain: str | None = None) -> StructuredProjectBrief:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is missing. Add it to backend/.env")

    masked_text, redacted_entities = mask_sensitive_info(raw_description)
    masked_company, company_entities = (
        mask_sensitive_info(company_name) if company_name else ("Not specified", [])
    )
    masked_domain, domain_entities = (
        mask_sensitive_info(domain) if domain else ("Not specified", [])
    )
    redacted_entities = list(
        dict.fromkeys(redacted_entities + company_entities + domain_entities)
    )

    client = genai.Client(api_key=api_key)
    prompt = f"""You are an AI academic-industry project architect for SKILLNEX.
Convert the following informal industry problem into a clear, structured academic project brief.
Include clarifying questions wherever key details (data format, timeline, scale, or success metrics) are missing.

Company: {masked_company}
Domain hint: {masked_domain}
Problem Description:
{masked_text}
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=StructuredProjectBrief,
            temperature=0.2,
        ),
    )

    brief = StructuredProjectBrief.model_validate_json(response.text)
    brief.redacted_entities = redacted_entities
    return brief
