import { NextResponse } from "next/server";
import { validateAndNormalizeLinkedInUrl } from "@/lib/linkedin-url";
import {
  createApifyProfileProvider,
  ProfileProviderError,
  type ProfileProvider,
} from "@/lib/profile-provider";
import type { ApiErrorResponse } from "@/types/profile";

export async function handleGetProfile(
  request: Request,
  provider: ProfileProvider = createApifyProfileProvider()
) {
  const { searchParams } = new URL(request.url);
  const rawUrl = searchParams.get("url") ?? "";

  const validation = validateAndNormalizeLinkedInUrl(rawUrl);
  if (!validation.ok) {
    const body: ApiErrorResponse = {
      error: {
        code: "INVALID_URL",
        message: validation.error,
      },
    };
    return NextResponse.json(body, { status: 400 });
  }

  try {
    const profile = await provider.getProfileByUrl(validation.normalizedUrl);
    return NextResponse.json(profile, { status: 200 });
  } catch (err) {
    if (err instanceof ProfileProviderError) {
      const body: ApiErrorResponse = {
        error: { code: err.code, message: err.message },
      };
      return NextResponse.json(body, { status: err.status });
    }

    const body: ApiErrorResponse = {
      error: {
        code: "UPSTREAM_ERROR",
        message: "An unexpected error occurred while fetching the profile.",
      },
    };
    return NextResponse.json(body, { status: 502 });
  }
}

export async function GET(request: Request) {
  return handleGetProfile(request);
}