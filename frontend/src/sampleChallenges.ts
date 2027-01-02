import type { ProjectBrief } from "./api";

// The first three industry scenarios from the Member 2 workbook.
export const challengeSamples = [
  {
    id: "PROB-001",
    title: "Complaint triage",
    description: "We receive around 4,000 customer complaints every week via email and web forms. Right now our staff reads them manually, which delays urgent fraud or billing escalations. We want a system that classifies each complaint, detects negative sentiment, flags high-priority cases and gives branch managers a simple dashboard. The sample export includes support@example.com as a fictional reply address.",
  },
  {
    id: "PROB-002",
    title: "Demand forecasting",
    description: "Our regional warehouses run out of fast-moving items or overstock slow ones during festive months. We have three years of weekly dispatch spreadsheets and want a forecasting tool that predicts eight weeks of demand per SKU and alerts planners when stockout risk crosses a threshold.",
  },
  {
    id: "PROB-003",
    title: "Defect detection",
    description: "Our assembly line inspects metal fasteners and small circuit boards by eye, and operators sometimes miss hairline cracks or missing solder joints. We need a lightweight camera prototype that flags defective units in real time and logs images for supervisor review.",
  },
] as const;

export const sampleComplaintBrief: ProjectBrief = {
  project_title: "Customer Complaint Triage",
  problem_statement: "Build a prototype that classifies customer support complaints by topic and sentiment and identifies urgent billing or fraud escalations for manual review.",
  objectives: [
    "Classify incoming complaints by topic and sentiment.",
    "Identify cases that may need urgent attention from support staff.",
  ],
  expected_deliverables: [
    "Complaint classification and sentiment pipeline.",
    "Urgency score and a dashboard for manual review.",
    "A report on topic accuracy and urgent-case recall.",
  ],
  required_skills: ["Python", "NLP", "Machine Learning", "SQL"],
  technologies: ["Scikit-learn", "Hugging Face"],
  milestones: [
    "Review the data and confirm the complaint labels.",
    "Train a baseline model and check routing errors.",
    "Demonstrate the review dashboard.",
  ],
  evaluation_criteria: ["Macro F1 for complaint topics.", "Recall for urgent cases."],
  clarifying_questions: [
    "Do historical tickets have urgency labels or escalation records?",
    "What response times and languages does the pilot need to support?",
    "Which anonymized examples can the student team use?",
  ],
  redacted_entities: ["EMAIL (1)"],
};
