export interface ProfileExperience {
  title: string;
  company: string;
  companyUrl: string | null;
  companyLogoUrl: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  duration: string | null;
  description: string | null;
}

export interface ProfileEducation {
  school: string;
  schoolUrl: string | null;
  schoolLogoUrl: string | null;
  degree: string | null;
  fieldOfStudy: string | null;
  period: string | null;
}

export interface LinkedInProfile {
  publicIdentifier: string;
  linkedinUrl: string;
  fullName: string;
  headline: string;
  about: string | null;
  location: string | null;
  photoUrl: string | null;
  experience: ProfileExperience[];
  education: ProfileEducation[];
  skills: string[];
}

export type ApiErrorCode =
  | "INVALID_URL"
  | "NOT_FOUND"
  | "RATE_LIMITED"
  | "UPSTREAM_ERROR"
  | "MISSING_CONFIG";

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    message: string;
  };
}