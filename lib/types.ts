export type Premises = {
  id: string;
  name: string;
  address: string;
  use: string;
  responsible_person: string;
  jobs: Job[];
};

export type JobType = "fire";

export type WorkflowStatus = "upcoming" | "in_progress" | "in_review" | "complete";

export const WORKFLOW_STATUS_LABELS: Record<WorkflowStatus, string> = {
  upcoming: "Upcoming",
  in_progress: "In Progress",
  in_review: "In Review",
  complete: "Complete",
};

export const WORKFLOW_STATUS_COLORS: Record<WorkflowStatus, string> = {
  upcoming: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  in_review: "bg-amber-100 text-amber-700",
  complete: "bg-green-100 text-green-700",
};

export type Job = {
  id: string;
  type: JobType;
  assessment_date: string;
  assessor_name: string;
  photos: Photo[];
  findings: Finding[];
  status: "draft" | "extracting" | "ready";
  workflow_status: WorkflowStatus;
};

export type RiskRating = {
  likelihood: number;
  severity: number;
  overall: number;
};

export type Finding = {
  id: string;
  category: string;
  location: string;
  hazard_description: string;
  persons_affected: string;
  existing_controls: string;
  current_risk: RiskRating;
  recommendations: string;
  residual_risk: RiskRating;
};

export type PhotoAnalysis = {
  image_description: string;
  categories_addressed: string[];
  findings: Finding[];
};

export type Photo = {
  id: string;
  file_name: string;
  data_url: string;
  location_hint: string;
  analysis: PhotoAnalysis | null;
  error: string | null;
};

export const CATEGORIES = [
  "Means of Escape",
  "Fire Detection and Warning Systems",
  "Fire Fighting Equipment",
  "Emergency Lighting",
  "Signs and Notices",
  "Structural Fire Protection",
  "Surface Spread of Flame",
  "Housekeeping and Maintenance",
  "Management of Fire Safety",
  "Arson Prevention",
] as const;

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  fire: "Fire Safety",
};
