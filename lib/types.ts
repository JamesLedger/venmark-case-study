export type Premises = {
  id: string;
  name: string;
  address: string;
  use: string;
  responsible_person: string;
  details: PremisesDetails;
  header_image: MeasurePhoto | null;
  jobs: Job[];
};

/**
 * Details that belong to the premises (client, assessment context) rather
 * than to an individual job. Shared across all jobs on a premises.
 */
export type PremisesDetails = {
  // Building
  property_description: string;

  // Client
  client_name: string;
  client_address: string;
  contact_name: string;
  contact_telephone: string;

  // Assessment context
  categories_of_persons: string; // e.g. "Residents, Staff, Visitors, Contractors"
  approximate_sleeping_numbers: string;
  special_consideration_groups: string;
  fire_response_policy: string; // e.g. "Stay Put" | "Simultaneous Evacuation"
  assembly_point: string;
  fire_loss_experience: string;
};

export const EMPTY_PREMISES_DETAILS: PremisesDetails = {
  property_description: "",
  client_name: "",
  client_address: "",
  contact_name: "",
  contact_telephone: "",
  categories_of_persons: "",
  approximate_sleeping_numbers: "",
  special_consideration_groups: "",
  fire_response_policy: "",
  assembly_point: "",
  fire_loss_experience: "",
};

export type JobType = "fire" | "asbestos";

export type WorkflowStatus =
  | "upcoming"
  | "in_progress"
  | "in_review"
  | "complete";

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

/**
 * Extended assessment metadata captured on the cover page of a fire risk
 * assessment report. All fields are free-text strings and optional — they
 * default to "" on job creation.
 */
export type JobDetails = {
  // Report dates (separate from the on-site assessment_date)
  date_of_report_completion: string;
  date_of_qa: string;
  date_of_issue: string;
  review_date: string; // recommended next review

  // Authoring / QA
  qa_name: string;
  report_validated_by: string;
  report_company: string;
};

export const EMPTY_JOB_DETAILS: JobDetails = {
  date_of_report_completion: "",
  date_of_qa: "",
  date_of_issue: "",
  review_date: "",
  qa_name: "",
  report_validated_by: "",
  report_company: "",
};

/** Image uploaded directly against a measure (stored as data URL). */
export type MeasurePhoto = {
  id: string;
  file_name: string;
  data_url: string;
};

/** A single fire equipment / measure entry in the "Measures in Place" section. */
export type Measure = {
  id: string;
  ref: string; // e.g. "M-1.0", "M-1.1", "M-2.0"
  description: string; // free text — what the measure is and where it is located
  photo_ids: string[]; // references to Photo.id on the same job
  photos: MeasurePhoto[]; // images uploaded directly against this measure
};

export type Job = {
  id: string;
  type: JobType;
  assessment_date: string;
  assessor_name: string;
  details: JobDetails;
  photos: Photo[];
  findings: Finding[];
  measures: Measure[];
  actions_taken: ActionTaken[];
  summary: string;
  status: "draft" | "extracting" | "ready";
  workflow_status: WorkflowStatus;
};

/** A recorded follow-up action against a hazard finding. */
export type ActionTaken = {
  id: string;
  date: string; // free text / ISO date
  finding_ref: string; // references Finding.id (may be free text if legacy)
  action: string;
  by_whom: string;
  further_actions: string;
  date_due: string;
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
  images?: MeasurePhoto[];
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

export const FIRE_CATEGORIES = [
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

export const ASBESTOS_CATEGORIES = [
  "Sprayed Coatings",
  "Thermal Insulation (Lagging)",
  "Asbestos Insulating Board (AIB)",
  "Asbestos Cement",
  "Textured Coatings",
  "Floor Tiles & Sheeting",
  "Gaskets, Seals & Ropes",
  "Roofing & Cladding",
  "Bitumen Products",
  "Management of Asbestos",
] as const;

export function categoriesForJobType(type: JobType): readonly string[] {
  return type === "asbestos" ? ASBESTOS_CATEGORIES : FIRE_CATEGORIES;
}

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  fire: "Fire Safety",
  asbestos: "Asbestos",
};

export const JOB_TYPE_REPORT_TITLES: Record<JobType, string> = {
  fire: "Fire Risk Assessment",
  asbestos: "Asbestos Management Survey",
};
