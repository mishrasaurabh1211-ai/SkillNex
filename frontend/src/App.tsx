import {
  Building2, Database, FileText, Factory, LayoutGrid, LoaderCircle, MessageSquare,
  Sparkles, TrendingUp, UsersRound,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { api, type CandidateMatch, type ProjectBrief, type StudentProfile } from "./api";
import { BriefContent, BriefPlaceholder, MatchList } from "./Results";
import { challengeSamples, sampleComplaintBrief } from "./sampleChallenges";
import { StudentDialog, StudentDirectory } from "./StudentDirectory";

const sampleIcons = { "PROB-001": MessageSquare, "PROB-002": TrendingUp, "PROB-003": Factory };
const connectionLabels = {
  checking: "Checking backend",
  online: "Backend connected",
  unavailable: "Backend unavailable",
};
type View = "challenge" | "directory";
type Action = "brief" | "matches";
type Connection = keyof typeof connectionLabels;

function reveal(target: RefObject<HTMLElement | null>) {
  window.requestAnimationFrame(() => {
    target.current?.focus({ preventScroll: true });
    target.current?.scrollIntoView({ block: "nearest" });
  });
}

function Hero() {
  return (
    <header className="hero">
      <div className="hero-copy">
        <h1>From industry challenge<br className="hero-break" /> to student shortlist.</h1>
        <p>Draft a project brief and find students with relevant portfolio work.</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <span className="hero-path" />
        <span className="hero-node hero-input"><MessageSquare size={25} strokeWidth={1.5} /></span>
        <span className="hero-node hero-brief"><FileText size={36} strokeWidth={1.45} /></span>
        <span className="hero-node hero-match"><UsersRound size={24} strokeWidth={1.5} /></span>
      </div>
    </header>
  );
}

export default function App() {
  const [view, setView] = useState<View>("challenge");
  const [connection, setConnection] = useState<Connection>("checking");
  const [healthAttempt, setHealthAttempt] = useState(0);
  const [description, setDescription] = useState("");
  const [selectedExample, setSelectedExample] = useState<string | null>(null);
  const [brief, setBrief] = useState<{ value: ProjectBrief; sample: boolean } | null>(null);
  const [matches, setMatches] = useState<CandidateMatch[] | null>(null);
  const [pending, setPending] = useState<Action | null>(null);
  const [error, setError] = useState<{ action: Action; message: string } | null>(null);
  const [profile, setProfile] = useState<StudentProfile | CandidateMatch | null>(null);
  const briefSection = useRef<HTMLElement>(null);
  const matchSection = useRef<HTMLElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    api.health(controller.signal).then((health) => {
      if (!controller.signal.aborted) setConnection(health.status === "ok" ? "online" : "unavailable");
    }).catch(() => {
      if (!controller.signal.aborted) setConnection("unavailable");
    });
    return () => controller.abort();
  }, [healthAttempt]);

  function openView(next: View) {
    setView(next);
    window.scrollTo(0, 0);
  }

  function editDescription(text: string, exampleId: string | null = null) {
    setSelectedExample(exampleId);
    if (text === description) return;
    setDescription(text);
    setBrief(null);
    setMatches(null);
    setError(null);
  }

  function openSampleBrief() {
    const example = challengeSamples[0];
    setSelectedExample(example.id);
    setDescription(example.description);
    setBrief({ value: sampleComplaintBrief, sample: true });
    setMatches(null);
    setError(null);
    reveal(briefSection);
  }

  async function generateBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (description.trim().length < 20 || pending) return;
    setPending("brief");
    setError(null);
    setMatches(null);
    try {
      const value = await api.createBrief(description.trim());
      setBrief({ value, sample: false });
      setConnection("online");
      reveal(briefSection);
    } catch (failure) {
      setError({ action: "brief", message: (failure as Error).message });
    } finally {
      setPending(null);
    }
  }

  async function findMatches() {
    if (!brief || pending) return;
    setPending("matches");
    setError(null);
    try {
      setMatches(await api.findMatches(brief.value));
      setConnection("online");
      reveal(matchSection);
    } catch (failure) {
      setError({ action: "matches", message: (failure as Error).message });
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to workspace</a>
      <aside className="sidebar">
        <button className="brand" type="button" onClick={() => openView("challenge")}>
          <span className="brand-icon" aria-hidden="true"><span /><span /><span /><span /></span>
          SkillNex
        </button>
        <nav className="navigation" aria-label="Workspace">
          <button type="button" onClick={() => openView("challenge")} aria-current={view === "challenge" ? "page" : undefined}>
            <LayoutGrid size={19} aria-hidden="true" /> <span>Challenge workspace</span>
          </button>
          <button type="button" onClick={() => openView("directory")} aria-current={view === "directory" ? "page" : undefined}>
            <UsersRound size={19} aria-hidden="true" /> <span>Student portfolios</span>
          </button>
        </nav>
        <button type="button" className="sidebar-data" onClick={() => openView("directory")}>
          <Database size={19} aria-hidden="true" />
          <span><strong>Demo dataset</strong><span>Fictional portfolios</span></span>
        </button>
      </aside>

      <div className="work-area">
        <header className="topbar">
          <p><Building2 size={17} aria-hidden="true" /> <span>Industry–academia collaboration</span></p>
          <div className="connection" role="status">
            <span className="service-status" data-status={connection}><span aria-hidden="true" /> {connectionLabels[connection]}</span>
            {connection === "unavailable" && (
              <button className="text-button" type="button" onClick={() => {
                setConnection("checking");
                setHealthAttempt((number) => number + 1);
              }}>Retry connection</button>
            )}
          </div>
        </header>
        <main id="main" className="workspace" tabIndex={-1}>
          {view === "directory" ? <StudentDirectory onOpen={setProfile} /> : (
            <>
              <Hero />
              <div className="workflow-grid">
                <section className="panel challenge-panel" aria-labelledby="challenge-heading">
                  <div className="section-title">
                    <span className="heading-icon"><MessageSquare size={19} aria-hidden="true" /></span>
                    <div>
                      <h2 id="challenge-heading">Company challenge</h2>
                      <p>Describe a problem your company wants to solve.</p>
                    </div>
                  </div>

                  <form onSubmit={generateBrief}>
                    <label htmlFor="description">Problem description</label>
                    <textarea
                      id="description"
                      value={description}
                      disabled={pending !== null}
                      onChange={(event) => editDescription(event.target.value)}
                      placeholder="What is the problem, who is affected and what should a student team build?"
                      rows={6}
                      minLength={20}
                      required
                      aria-describedby="description-help"
                    />
                    <p className="description-meta" id="description-help">At least 20 characters</p>
                    <div className="samples">
                      <p>Try a sample challenge</p>
                      <div className="sample-buttons">
                        {challengeSamples.map((example) => {
                          const Icon = sampleIcons[example.id];
                          return (
                            <button
                              key={example.id}
                              type="button"
                              className="sample-button"
                              aria-pressed={selectedExample === example.id}
                              disabled={pending !== null}
                              onClick={() => editDescription(example.description, example.id)}
                            >
                              <Icon size={16} aria-hidden="true" />
                              {example.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {error?.action === "brief" && <p className="notice error" role="alert">{error.message}</p>}
                    <div className="challenge-actions">
                      <button className="primary-button" type="submit" disabled={pending !== null || description.trim().length < 20}>
                        {pending === "brief" ? <LoaderCircle size={18} aria-hidden="true" className="spin" /> : <Sparkles size={18} aria-hidden="true" />}
                        {pending === "brief" ? "Generating brief…" : "Generate brief"}
                      </button>
                      <button className="text-button" type="button" onClick={openSampleBrief} disabled={pending !== null}>
                        Open sample brief
                      </button>
                    </div>
                  </form>
                </section>

                <section
                  ref={briefSection}
                  className="panel brief-panel"
                  tabIndex={-1}
                  aria-labelledby="brief-heading"
                  aria-busy={pending === "brief"}
                >
                  <div className="section-title">
                    <span className="heading-icon"><FileText size={20} aria-hidden="true" /></span>
                    <div>
                      <h2 id="brief-heading">Project brief</h2>
                      <p>Review the scope before finding students.</p>
                    </div>
                  </div>
                  {brief ? (
                    <>
                      <BriefContent brief={brief.value} sample={brief.sample} />
                      {error?.action === "matches" && <p className="notice error" role="alert">{error.message}</p>}
                      <button className="primary-button match-button" type="button" onClick={findMatches} disabled={pending !== null}>
                        {pending === "matches" ? <LoaderCircle size={18} aria-hidden="true" className="spin" /> : <UsersRound size={19} aria-hidden="true" />}
                        {pending === "matches" ? "Finding students…" : "Find matching students"}
                      </button>
                    </>
                  ) : <BriefPlaceholder busy={pending === "brief"} />}
                </section>
              </div>
              {matches && (
                <section ref={matchSection} className="panel results-panel" tabIndex={-1} aria-labelledby="matches-heading">
                  <MatchList matches={matches} onOpen={setProfile} />
                </section>
              )}
            </>
          )}
        </main>
      </div>
      {profile && <StudentDialog student={profile} onClose={() => setProfile(null)} />}
    </div>
  );
}
