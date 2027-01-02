import { CircleHelp, FileText, FolderOpen, ShieldCheck, UsersRound } from "lucide-react";
import type { CandidateMatch, ProjectBrief } from "./api";
import { Avatar, SkillList } from "./StudentDirectory";

export function BriefPlaceholder({ busy }: { busy: boolean }) {
  return (
    <div className="brief-placeholder" aria-live="polite">
      <div className="paper-mark" aria-hidden="true">
        <span><FileText size={34} strokeWidth={1.45} /></span>
      </div>
      <div>
        <p className="placeholder-title">{busy ? "Drafting your project brief…" : "Your project brief starts here"}</p>
        <p>{busy ? "Organizing the challenge into goals, skills and deliverables." : "Generate a brief to review objectives, required skills and open questions."}</p>
      </div>
    </div>
  );
}

function BriefList({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="brief-list">
      <h4>{title}</h4>
      <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </div>
  );
}

function redactionLabel(item: string) {
  return item.replace(/^EMAIL\b/, "Email").replace(/^PHONE\b/, "Phone").replace(/^SECRET_TOKEN\b/, "Secret token");
}

export function BriefContent({ brief, sample }: { brief: ProjectBrief; sample: boolean }) {
  return (
    <div className="brief-content">
      <div className="brief-content-title">
        <h3>{brief.project_title}</h3>
        <span className="mode-label">{sample ? "Sample brief" : "Generated brief"}</span>
      </div>
      <p className="brief-summary">{brief.problem_statement}</p>
      {brief.redacted_entities.length > 0 && (
        <div className="notice privacy-notice">
          <ShieldCheck size={19} aria-hidden="true" />
          <p><strong>{sample ? "Sample redactions" : "Masked by the backend"}</strong> {brief.redacted_entities.map(redactionLabel).join(", ")}</p>
        </div>
      )}
      {brief.required_skills.length > 0 && (
        <div className="brief-skills">
          <h4>Required skills</h4>
          <SkillList skills={brief.required_skills} />
        </div>
      )}
      {brief.technologies.length > 0 && (
        <div className="brief-skills">
          <h4>Suggested technologies</h4>
          <SkillList skills={brief.technologies} />
        </div>
      )}
      <div className="brief-columns">
        <BriefList title="Objectives" items={brief.objectives} />
        <BriefList title="Deliverables" items={brief.expected_deliverables} />
      </div>
      {brief.clarifying_questions.length > 0 && (
        <div className="questions">
          <CircleHelp size={19} aria-hidden="true" />
          <BriefList title="Questions for the company" items={brief.clarifying_questions} />
        </div>
      )}
      {(brief.milestones.length > 0 || brief.evaluation_criteria.length > 0) && (
        <details className="brief-details">
          <summary>Milestones and evaluation criteria</summary>
          <div className="brief-columns">
            <BriefList title="Milestones" items={brief.milestones} />
            <BriefList title="Evaluation criteria" items={brief.evaluation_criteria} />
          </div>
        </details>
      )}
    </div>
  );
}

export function MatchList({ matches, onOpen }: {
  matches: CandidateMatch[];
  onOpen: (student: CandidateMatch) => void;
}) {
  return (
    <>
      <header className="match-header">
        <div className="section-title">
          <span className="heading-icon"><UsersRound size={20} aria-hidden="true" /></span>
          <div>
            <h2 id="matches-heading">Recommended students</h2>
            <p>Ranked by similarity between the project brief and student portfolios.</p>
          </div>
        </div>
        <span className="mode-label">Semantic similarity</span>
      </header>
      {matches.length === 0 ? (
        <p className="empty-matches">The backend returned no matching profiles for this project.</p>
      ) : (
        <ol className="matches" aria-label="Students in match order">
          {matches.map((student) => {
            const project = student.projects[0];
            return (
              <li className="match" key={student.student_id}>
                <div className="match-person">
                  <Avatar student={student} />
                  <div>
                    <h3>{student.name}</h3>
                    <p>{student.degree}</p>
                  </div>
                  <div className="match-score">
                    <strong>{student.match_score.toFixed(1)}<span>%</span></strong>
                    <span>Match score</span>
                  </div>
                </div>
                <div className="match-reason">
                  <p>{student.explanation.replace("verified skill overlap", "skill overlap")}</p>
                  <SkillList skills={student.matched_skills} />
                </div>
                {project && (
                  <div className="match-evidence">
                    <FolderOpen size={18} aria-hidden="true" />
                    <div>
                      <h4>{project.title}</h4>
                      <p>{project.description}</p>
                    </div>
                  </div>
                )}
                <footer className="match-footer">
                  <button className="text-button" type="button" onClick={() => onOpen(student)}>
                    View portfolio
                    <span className="sr-only"> for {student.name}</span>
                  </button>
                </footer>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
