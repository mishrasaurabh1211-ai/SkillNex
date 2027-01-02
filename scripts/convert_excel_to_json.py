import json
from pathlib import Path
import pandas as pd

EXCEL_PATH = Path("data/raw/SKILLNEX_Member2_Demo_Dataset.xlsx")
OUTPUT_PATH = Path("data/processed/students.json")


def split_list(val) -> list[str]:
    if pd.isna(val):
        return []
    return [item.strip() for item in str(val).split(",") if item.strip()]


def main() -> None:
    profiles_df = pd.read_excel(EXCEL_PATH, sheet_name="Student_Profiles")
    projects_df = pd.read_excel(EXCEL_PATH, sheet_name="Student_Projects")

    projects_by_student: dict[str, list[dict]] = {}
    for _, row in projects_df.iterrows():
        sid = str(row["Student_ID"]).strip()
        projects_by_student.setdefault(sid, []).append({
            "title": str(row["Project_Title"]).strip(),
            "description": str(row["Project_Description"]).strip(),
            "technologies": split_list(row["Technologies_Used"]),
        })

    students: list[dict] = []
    for _, row in profiles_df.iterrows():
        sid = str(row["Student_ID"]).strip()
        students.append({
            "student_id": sid,
            "name": str(row["Full_Name"]).strip(),
            "degree": str(row["Degree"]).strip(),
            "department": str(row["Department"]).strip(),
            "skills": split_list(row["Skills"]),
            "interests": split_list(row["Areas_of_Interest"]),
            "verified": str(row["Verification_Status"]).strip().lower() == "verified",
            "projects": projects_by_student.get(sid, []),
        })

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    # UTF-8 without BOM
    OUTPUT_PATH.write_text(
        json.dumps(students, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(students)} students to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
