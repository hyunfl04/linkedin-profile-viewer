import { describe, expect, it, vi } from "vitest";
import { handleGetProfile } from "@/app/api/profile/route";
import { ProfileProviderError, type ProfileProvider } from "@/lib/profile-provider";

describe("GET /api/profile integration flow", () => {
  it("returns 400 INVALID_URL for invalid input without calling provider", async () => {
    const mockProvider: ProfileProvider = {
      getProfileByUrl: vi.fn(),
    };

    const req = new Request(
      "http://localhost:3000/api/profile?url=https://google.com"
    );
    const res = await handleGetProfile(req, mockProvider);
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error.code).toBe("INVALID_URL");
    expect(mockProvider.getProfileByUrl).not.toHaveBeenCalled();
  });

  it("returns 200 with mapped profile when provider succeeds", async () => {
    const mockProvider: ProfileProvider = {
      getProfileByUrl: vi.fn().mockResolvedValue({
        publicIdentifier: "williamhgates",
        linkedinUrl: "https://www.linkedin.com/in/williamhgates",
        fullName: "Bill Gates",
        headline: "Chair, Gates Foundation",
        about: null,
        location: "Seattle, WA, United States",
        photoUrl: null,
        experience: [],
        education: [],
        skills: ["Leadership"],
      }),
    };

    const req = new Request(
      "http://localhost:3000/api/profile?url=https://www.linkedin.com/in/williamhgates/"
    );
    const res = await handleGetProfile(req, mockProvider);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.fullName).toBe("Bill Gates");
    expect(mockProvider.getProfileByUrl).toHaveBeenCalledWith(
      "https://www.linkedin.com/in/williamhgates"
    );
  });

  it("returns 404 NOT_FOUND when provider throws NOT_FOUND", async () => {
    const mockProvider: ProfileProvider = {
      getProfileByUrl: vi.fn().mockRejectedValue(
        new ProfileProviderError("NOT_FOUND", "Profile not found", 404)
      ),
    };

    const req = new Request(
      "http://localhost:3000/api/profile?url=https://www.linkedin.com/in/does-not-exist"
    );
    const res = await handleGetProfile(req, mockProvider);
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});