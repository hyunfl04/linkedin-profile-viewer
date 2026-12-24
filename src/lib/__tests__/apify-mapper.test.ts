import { describe, expect, it } from "vitest";
import { mapApifyProfileToDomain } from "@/lib/apify-mapper";

describe("mapApifyProfileToDomain", () => {
  it("maps raw Apify profile data into clean domain shape", () => {
    const profile = mapApifyProfileToDomain({
      publicIdentifier: "williamhgates",
      linkedinUrl: "https://www.linkedin.com/in/williamhgates",
      firstName: "Bill",
      lastName: "Gates",
      headline: "Chair, Gates Foundation",
      location: { parsed: { text: "Seattle, WA, United States" } },
      photo: "https://example.com/photo.jpg",
      experience: [
        {
          position: "Founder",
          companyName: "Breakthrough Energy ",
          startDate: { text: "2015" },
          endDate: { text: "Present" },
          duration: "12 yrs",
        },
      ],
      education: [
        {
          schoolName: "Harvard University",
          period: "1973 - 1975",
        },
      ],
      topSkills: ["Strategy"],
      skills: [{ name: "Philanthropy" }, "Strategy"],
    });

    expect(profile.fullName).toBe("Bill Gates");
    expect(profile.experience[0].company).toBe("Breakthrough Energy");
    expect(profile.education[0].school).toBe("Harvard University");
    expect(profile.skills).toEqual(["Strategy", "Philanthropy"]);
  });

  it("handles missing optional fields gracefully", () => {
    const profile = mapApifyProfileToDomain({
      publicIdentifier: "minimal-user",
      firstName: "An",
      lastName: null,
    });

    expect(profile.fullName).toBe("An");
    expect(profile.experience).toEqual([]);
    expect(profile.education).toEqual([]);
    expect(profile.skills).toEqual([]);
    expect(profile.photoUrl).toBeNull();
  });
});