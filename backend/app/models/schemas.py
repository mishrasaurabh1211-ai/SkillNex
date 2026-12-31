from pydantic import BaseModel, Field


class ProblemInput(BaseModel):
    raw_description: str = Field(..., min_length=20, description="Informal industry problem description")
    company_name: str | None = Field(default=None, description="Optional company name")
    domain: str | None = Field(default=None, description="Optional domain hint (e.g., NLP, Computer Vision, Web)")


class StructuredProjectBrief(BaseModel):
    project_title: str
    problem_statement: str
    objectives: list[str]
    expected_deliverables: list[str]
    required_skills: list[str]
    technologies: list[str]
    milestones: list[str]
    evaluation_criteria: list[str]
    clarifying_questions: list[str]
    redacted_entities: list[str] = Field(default_factory=list, description="Masked sensitive items detected")
