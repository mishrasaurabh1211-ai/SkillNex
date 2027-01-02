import { FolderOpen, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api, type Portfolio, type StudentProfile } from "./api";

export function Avatar({ student }: { student: Portfolio }) {
  const initials = student.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  return (
    <span className="avatar" data-tone={student.student_id.charCodeAt(student.student_id.length - 1) % 4} aria-hidden="true">
      {initials}
    </span>
  );
}

export function SkillList({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null;
  return (
    <ul className="skill-list" role="list">
      {skills.map((skill, index) => <li key={index}>{skill}</li>)}
    </ul>
  );
}

export function StudentDirectory({ onOpen }: { onOpen: (student: StudentProfile) => void }) {
  const [students, setStudents] = useState<StudentProfile[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.students(controller.signal).then(setStudents).catch((failure: Error) => {
      if (!controller.signal.aborted) setError(failure.message);
    });
    return () => controller.abort();
  }, [attempt]);

  const keyword = query.trim().toLowerCase();
  const filtered = students?.filter((student) =>
    [
      student.name, student.degree, student.department, ...student.skills, ...student.interests,
      ...student.projects.flatMap((project) => [project.title, ...project.technologies]),
    ].join(" ").toLowerCase().includes(keyword),
  );

  return (
    <section className="directory">
      <header className="directory-header">
        <div>
          <h1>Student portfolios</h1>
          <p>Browse the team’s fictional profiles, skills and project work.</p>
        </div>
        <label className="search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, project or skill"
            aria-label="Search student portfolios"
          />
        </label>
      </header>
      {error && (
        <div className="notice error" role="alert">
          <p>{error}</p>
          <button className="text-button" type="button" onClick={() => {
            setError("");
            setAttempt((number) => number + 1);
          }}>Retry</button>
        </div>
      )}
      {!students && !error && <p role="status">Loading portfolios…</p>}
      {filtered && filtered.length === 0 && <p role="status">No portfolios match your search.</p>}
      {filtered && (
        <div className="directory-grid">
          {filtered.map((student) => (
            <article className="portfolio-tile" key={student.student_id}>
              <header>
                <Avatar student={student} />
                <div>
                  <h2>{student.name}</h2>
                  <p>{student.degree}</p>
                </div>
              </header>
              <p className="portfolio-focus">{student.department}</p>
              {student.interests.length > 0 && <p>{student.interests.join(" · ")}</p>}
              <SkillList skills={student.skills.slice(0, 4)} />
              <button className="text-button" type="button" onClick={() => onOpen(student)}>
                View portfolio
                <span className="sr-only"> for {student.name}</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

type PortfolioDetails = Portfolio & Partial<Pick<StudentProfile, "department" | "interests">>;

export function StudentDialog({ student, onClose }: { student: PortfolioDetails; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  return (
    <dialog
      className="student-dialog"
      ref={ref}
      aria-labelledby="student-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <div className="dialog-body">
        <button
          type="button"
          className="icon-button close-dialog"
          aria-label="Close portfolio"
          onClick={() => ref.current?.close()}
          autoFocus
        >
          <X size={22} aria-hidden="true" />
        </button>
        <div className="profile-title">
          <Avatar student={student} />
          <div>
            <h2 id="student-dialog-title">{student.name}</h2>
            <p>{[student.degree, student.department].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        {!!student.interests?.length && <p className="profile-summary">{student.interests.join(" · ")}</p>}
        <SkillList skills={student.skills} />
        <h3 className="profile-projects-title"><FolderOpen size={18} aria-hidden="true" /> Portfolio projects</h3>
        {student.projects.length === 0 && <p className="profile-summary">This sample profile has no listed projects.</p>}
        {student.projects.map((project, index) => (
          <article className="profile-project" key={index}>
            <h4>{project.title}</h4>
            <p>{project.description}</p>
            <SkillList skills={project.technologies} />
          </article>
        ))}
      </div>
    </dialog>
  );
}
