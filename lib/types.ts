export type PremisesDetails = {
  name: string;
  address: string;
  use: string;
  responsible_person: string;
  assessment_date: string;
  assessor_name: string;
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

export type Job = {
  premises: PremisesDetails | null;
  photos: Photo[];
  status: "draft" | "extracting" | "ready";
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
