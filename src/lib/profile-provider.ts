import {
  mapApifyProfileToDomain,
  type ApifyRawProfile,
} from "@/lib/apify-mapper";
import type { ApiErrorCode, LinkedInProfile } from "@/types/profile";

export class ProfileProviderError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ProfileProviderError";
  }
}

export interface ProfileProvider {
  getProfileByUrl(normalizedUrl: string): Promise<LinkedInProfile>;
}

export function createApifyProfileProvider(): ProfileProvider {
  return {
    async getProfileByUrl(normalizedUrl: string): Promise<LinkedInProfile> {
      const token = process.env.APIFY_TOKEN;
      const actorId = process.env.APIFY_ACTOR_ID;

      if (!token || !actorId) {
        throw new ProfileProviderError(
          "MISSING_CONFIG",
          "Server is missing Apify configuration (APIFY_TOKEN or APIFY_ACTOR_ID).",
          500
        );
      }

      const endpoint = `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?token=${encodeURIComponent(token)}`;

      let response: Response;
      try {
        response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ queries: [normalizedUrl] }),
          // Next.js: don't cache raw upstream errors
          cache: "no-store",
        });
      } catch {
        throw new ProfileProviderError(
          "UPSTREAM_ERROR",
          "Could not reach the LinkedIn data source. Please try again later.",
          502
        );
      }

      if (response.status === 429) {
        throw new ProfileProviderError(
          "RATE_LIMITED",
          "Data source rate limit reached. Please wait and try again.",
          429
        );
      }

      if (!response.ok) {
        throw new ProfileProviderError(
          "UPSTREAM_ERROR",
          `Data source returned HTTP ${response.status}.`,
          502
        );
      }

      const items = (await response.json()) as ApifyRawProfile[];
      if (!Array.isArray(items) || items.length === 0) {
        throw new ProfileProviderError(
          "NOT_FOUND",
          "No LinkedIn profile found for this URL.",
          404
        );
      }

      const first = items[0];
      if (!first || (!first.firstName && !first.lastName && !first.publicIdentifier)) {
        throw new ProfileProviderError(
          "NOT_FOUND",
          "Profile data was empty or unavailable.",
          404
        );
      }

      return mapApifyProfileToDomain(first);
    },
  };
}