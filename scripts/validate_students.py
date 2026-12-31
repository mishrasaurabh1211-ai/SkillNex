import json
import sys
from pathlib import Path

REQUIRED_STUDENT_FIELDS = {
    "student_id": str,
    "name": str,
    "degree": str,
    "skills": list,
    "verified": bool,
    "projects": list,
}

REQUIRED_PROJECT_FIELDS = {
    "title": str,
    "description": str,
    "technologies": list,
}


def validate(path: Path) -> int:
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        print(f"ERROR: {path} contains a UTF-8 BOM. Save it as UTF-8 (without BOM).")
        return 1

    try:
        data = json.loads(raw.decode("utf-8"))
    except json.JSONDecodeError as exc:
        print(f"ERROR: Invalid JSON in {path}: {exc}")
        return 1

    if not isinstance(data, list) or not data:
        print("ERROR: Top-level JSON must be a non-empty list of student objects.")
        return 1

    seen_ids: set[str] = set()
    errors: list[str] = []

    for i, student in enumerate(data):
        label = f"students[{i}]"
        if not isinstance(student, dict):
            errors.append(f"{label}: expected an object")
            continue

        sid = student.get("student_id")
        if sid in seen_ids:
            errors.append(f"{label}: duplicate student_id '{sid}'")
        elif isinstance(sid, str):
            seen_ids.add(sid)

        for field, expected_type in REQUIRED_STUDENT_FIELDS.items():
            if field not in student:
                errors.append(f"{label} ({sid}): missing '{field}'")
            elif not isinstance(student[field], expected_type):
                errors.append(f"{label} ({sid}): '{field}' must be {expected_type.__name__}")

        for j, proj in enumerate(student.get("projects", [])):
            plabel = f"{label} ({sid}).projects[{j}]"
            if not isinstance(proj, dict):
                errors.append(f"{plabel}: expected an object")
                continue
            for field, expected_type in REQUIRED_PROJECT_FIELDS.items():
                if field not in proj:
                    errors.append(f"{plabel}: missing '{field}'")
                elif not isinstance(proj[field], expected_type):
                    errors.append(f"{plabel}: '{field}' must be {expected_type.__name__}")

    if errors:
        print(f"Validation failed with {len(errors)} issue(s):")
        for err in errors:
            print(f"  - {err}")
        return 1

    print(f"OK: {len(data)} student profile(s) validated cleanly in {path}.")
    return 0


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("data/processed/students.json")
    raise SystemExit(validate(target))
