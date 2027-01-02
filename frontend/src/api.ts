export interface PortfolioProject {
  title: string;
  description: string;
  technologies: string[];
}

export interface Portfolio {
  student_id: string;
  name: string;
  degree: string;
  skills: string[];
  verified: boolean;
  projects: PortfolioProject[];
}

export interface StudentProfile extends Portfolio {
  department: string;
  interests: string[];
}

export interface ProjectBrief {
  project_title: string;
  problem_statement: string;
  objectives: string[];
  expected_deliverables: string[];
  required_skills: string[];
  technologies: string[];
  milestones: string[];
  evaluation_criteria: string[];
  clarifying_questions: string[];
  redacted_entities: string[];
}

export interface CandidateMatch extends Portfolio {
  match_score: number;
  matched_skills: string[];
  explanation: string;
}

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

async function request<T>(path: string, failureMessage: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiBase + path, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("Could not reach the SkillNex backend. Check that it is running and try again.");
  }
  if (response.status === 422) throw new Error("The backend could not validate this request.");
  if (!response.ok) throw new Error(failureMessage);
  try {
    return await response.json() as T;
  } catch {
    throw new Error("The backend returned an unexpected response. Check the API address and try again.");
  }
}

function post<T>(path: string, body: object, failureMessage: string): Promise<T> {
  return request<T>(path, failureMessage, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export const api = {
  health: (signal: AbortSignal) => request<{ status: string }>(
    "/health", "The SkillNex backend is unavailable.", { signal },
  ),
  students: async (signal: AbortSignal) => {
    const result = await request<{ students: StudentProfile[] }>(
      "/api/students", "Could not load the student portfolios.", { signal },
    );
    return result.students;
  },
  createBrief: (raw_description: string) => post<ProjectBrief>(
    "/api/problems/structure",
    { raw_description },
    "Brief generation failed. Check the backend’s Gemini configuration or open the sample brief.",
  ),
  findMatches: async (brief: ProjectBrief) => {
    const result = await post<{ matches: CandidateMatch[] }>(
      "/api/match",
      { problem_statement: brief.problem_statement, required_skills: brief.required_skills, top_k: 5 },
      "Could not rank students. Check that the backend’s matching model is available and try again.",
    );
    return result.matches;
  },
};
