# SKILLNEX Demo Dataset

This folder contains fictional, synthetic demonstration data created for the CodeCraft Hackathon SKILLNEX proof of concept. No real student credentials or company data are used.

## Raw Dataset (`data/raw/SKILLNEX_Member2_Demo_Dataset.xlsx`)

| Sheet | Contents |
| :--- | :--- |
| `Summary_Dashboard` | Live KPI cards (`COUNTA` / `COUNTIF` / `AVERAGEIF`), verification status breakdown + chart, and evaluation outcome averages. |
| `Student_Profiles` | 12 fictional students (`STU-001`–`STU-012`) across varied departments with academic background, skills, interests, certificates, achievements, verification status, availability, and project count. |
| `Student_Projects` | 30 fictional projects (`PRJ-001`–`PRJ-030`, 2–3 per student) linked by `Student_ID`, with descriptions and technologies used for embedding/matching. |
| `Industry_Problems` | 5 fictional informal company challenges (`PROB-001`–`PROB-005`) with target skills, complexity, duration, expected deliverables, and clarifying questions. |
| `Project_Evaluations` | 7 simulated team evaluations (`EVAL-001`–`EVAL-007`) with rubric scores, reviewer notes, and selection statuses (`Selected`, `Shortlisted`, `Review`). |

## Scoring Formula (`Weighted_Total`)

Each evaluated team in `Project_Evaluations` is scored on a 0–100 scale using:

`Weighted_Total = ROUND(Functional*0.25 + Model_Performance*0.30 + Code_Quality*0.20 + Innovation*0.15 + Documentation*0.10, 1)`-
