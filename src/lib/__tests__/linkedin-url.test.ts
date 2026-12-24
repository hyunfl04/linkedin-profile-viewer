import { describe, expect, it } from "vitest";
import { validateAndNormalizeLinkedInUrl } from "@/lib/linkedin-url";

describe("validateAndNormalizeLinkedInUrl", () => {
  it("accepts a standard linkedin profile URL", () => {
    const result = validateAndNormalizeLinkedInUrl(
      "https://www.linkedin.com/in/williamhgates/"
    );
    expect(result).toEqual({
      ok: true,
      publicIdentifier: "williamhgates",
      normalizedUrl: "https://www.linkedin.com/in/williamhgates",
    });
  });

  it("strips query parameters and trims whitespace", () => {
    const result = validateAndNormalizeLinkedInUrl(
      "  https://vn.linkedin.com/in/williamhgates?utm_source=share  "
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.normalizedUrl).toBe(
        "https://www.linkedin.com/in/williamhgates"
      );
    }
  });

  it("supports percent-encoded Vietnamese slugs", () => {
    const result = validateAndNormalizeLinkedInUrl(
      "https://www.linkedin.com/in/kh%C3%A1nh-huy%E1%BB%81n-ho%C3%A0ng-th%E1%BB%8B-62303a439/"
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.publicIdentifier).toBe("khánh-huyền-hoàng-thị-62303a439");
    }
  });

  it("rejects non-linkedin domains and company pages", () => {
    expect(
      validateAndNormalizeLinkedInUrl("https://github.com/williamhgates").ok
    ).toBe(false);
    expect(
      validateAndNormalizeLinkedInUrl("https://www.linkedin.com/company/microsoft/")
        .ok
    ).toBe(false);
    expect(validateAndNormalizeLinkedInUrl("").ok).toBe(false);
  });
});