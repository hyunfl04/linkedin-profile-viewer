import type {
  LinkedInProfile,
  ProfileEducation,
  ProfileExperience,
} from "@/types/profile";

interface ApifyDate {
  year?: number | null;
  month?: number | null;
  text?: string | null;
}

interface ApifyLogo {
  url?: string | null;
}

interface ApifyExperience {
  position?: string | null;
  companyName?: string | null;
  companyLinkedinUrl?: string | null;
  companyLogo?: ApifyLogo | null;
  location?: string | null;
  startDate?: ApifyDate | null;
  endDate?: ApifyDate | null;
  duration?: string | null;
  description?: string | null;
}

interface ApifyEducation {
  schoolName?: string | null;
  schoolLinkedinUrl?: string | null;
  schoolLogo?: ApifyLogo | null;
  degree?: string | null;
  fieldOfStudy?: string | null;
  period?: string | null;
}

type ApifySkillItem = string | { name?: string | null; title?: string | null };

export interface ApifyRawProfile {
  publicIdentifier?: string | null;
  linkedinUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  headline?: string | null;
  about?: string | null;
  location?: {
    linkedinText?: string | null;
    parsed?: { text?: string | null } | null;
  } | null;
  photo?: string | null;
  profilePicture?: ApifyLogo | null;
  experience?: ApifyExperience[] | null;
  education?: ApifyEducation[] | null;
  skills?: ApifySkillItem[] | null;
  topSkills?: ApifySkillItem[] | null;
}

function cleanText(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function extractSkillName(item: ApifySkillItem): string | null {
  if (typeof item === "string") return cleanText(item);
  return cleanText(item?.name) ?? cleanText(item?.title);
}

export function mapApifyProfileToDomain(raw: ApifyRawProfile): LinkedInProfile {
  const firstName = cleanText(raw.firstName) ?? "";
  const lastName = cleanText(raw.lastName) ?? "";
  const fullName = `${firstName} ${lastName}`.trim() || raw.publicIdentifier || "Unknown Profile";

  const experience: ProfileExperience[] = (raw.experience ?? [])
    .filter((item) => item && (item.position || item.companyName))
    .map((item) => ({
      title: cleanText(item.position) ?? "Untitled role",
      company: cleanText(item.companyName) ?? "Unknown company",
      companyUrl: cleanText(item.companyLinkedinUrl),
      companyLogoUrl: cleanText(item.companyLogo?.url),
      location: cleanText(item.location),
      startDate: cleanText(item.startDate?.text),
      endDate: cleanText(item.endDate?.text),
      duration: cleanText(item.duration),
      description: cleanText(item.description),
    }));

  const education: ProfileEducation[] = (raw.education ?? [])
    .filter((item) => item && item.schoolName)
    .map((item) => ({
      school: cleanText(item.schoolName) ?? "Unknown school",
      schoolUrl: cleanText(item.schoolLinkedinUrl),
      schoolLogoUrl: cleanText(item.schoolLogo?.url),
      degree: cleanText(item.degree),
      fieldOfStudy: cleanText(item.fieldOfStudy),
      period: cleanText(item.period),
    }));

  const skillSet = new Set<string>();
  for (const item of [...(raw.topSkills ?? []), ...(raw.skills ?? [])]) {
    const name = extractSkillName(item);
    if (name) skillSet.add(name);
  }

  return {
    publicIdentifier: cleanText(raw.publicIdentifier) ?? "",
    linkedinUrl: cleanText(raw.linkedinUrl) ?? "",
    fullName,
    headline: cleanText(raw.headline) ?? "",
    about: cleanText(raw.about),
    location:
      cleanText(raw.location?.parsed?.text) ??
      cleanText(raw.location?.linkedinText),
    photoUrl: cleanText(raw.photo) ?? cleanText(raw.profilePicture?.url),
    experience,
    education,
    skills: Array.from(skillSet),
  };
}