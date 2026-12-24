const ALLOWED_HOSTS = new Set([
  "linkedin.com",
  "www.linkedin.com",
  "vn.linkedin.com",
]);

export type UrlValidationResult =
  | { ok: true; normalizedUrl: string; publicIdentifier: string }
  | { ok: false; error: string };

export function validateAndNormalizeLinkedInUrl(
  rawInput: string
): UrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: "Please enter a LinkedIn profile URL." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid URL format. Example: https://www.linkedin.com/in/username" };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { ok: false, error: "URL must start with http:// or https://." };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host) && !host.endsWith(".linkedin.com")) {
    return { ok: false, error: "URL must be a linkedin.com profile link." };
  }

  // Matches /in/<slug> with optional trailing slash
  const match = parsed.pathname.match(/^\/in\/([^/]+)\/?$/i);
  if (!match || !match[1]) {
    return {
      ok: false,
      error: "URL must point to a personal profile (/in/username).",
    };
  }

  let decodedSlug: string;
  try {
    decodedSlug = decodeURIComponent(match[1]).trim();
  } catch {
    return { ok: false, error: "URL contains an invalid encoded profile slug." };
  }

  if (!decodedSlug) {
    return { ok: false, error: "Profile identifier cannot be empty." };
  }

  const encodedSlug = encodeURIComponent(decodedSlug);

  return {
    ok: true,
    publicIdentifier: decodedSlug,
    normalizedUrl: `https://www.linkedin.com/in/${encodedSlug}`,
  };
}