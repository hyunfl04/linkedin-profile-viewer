"use client";

import { useState, type FormEvent } from "react";
import type { ApiErrorResponse, LinkedInProfile } from "@/types/profile";

type ViewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; profile: LinkedInProfile }
  | { status: "error"; code: string; message: string };

const ERROR_TITLES: Record<string, string> = {
  INVALID_URL: "Invalid LinkedIn URL",
  NOT_FOUND: "Profile Not Found",
  RATE_LIMITED: "Rate Limit Reached",
  MISSING_CONFIG: "Server Configuration Error",
  UPSTREAM_ERROR: "Data Source Error",
};

export default function HomePage() {
  const [urlInput, setUrlInput] = useState("");
  const [view, setView] = useState<ViewState>({ status: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = urlInput.trim();

    if (!trimmed) {
      setView({
        status: "error",
        code: "INVALID_URL",
        message: "Please enter a LinkedIn profile URL.",
      });
      return;
    }

    setView({ status: "loading" });

    try {
      const response = await fetch(
        `/api/profile?url=${encodeURIComponent(trimmed)}`
      );
      const data = await response.json();

      if (!response.ok) {
        const errBody = data as ApiErrorResponse;
        setView({
          status: "error",
          code: errBody?.error?.code ?? "UPSTREAM_ERROR",
          message:
            errBody?.error?.message ??
            "Could not load this LinkedIn profile. Please try again.",
        });
        return;
      }

      setView({ status: "success", profile: data as LinkedInProfile });
    } catch {
      setView({
        status: "error",
        code: "UPSTREAM_ERROR",
        message: "Network error. Please check your connection and try again.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            LinkedIn Profile Viewer
          </h1>
          <p className="text-sm text-slate-600 sm:text-base">
            Paste a public LinkedIn profile URL to view a clean summary of their
            experience, education, and skills.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
        >
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://www.linkedin.com/in/williamhgates"
            aria-label="LinkedIn profile URL"
            className="w-full min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={view.status === "loading"}
            className="shrink-0 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {view.status === "loading" ? "Loading..." : "View Profile"}
          </button>
        </form>

        {view.status === "loading" && (
          <section
            aria-live="polite"
            className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-sm"
          >
            Fetching LinkedIn profile data... This usually takes 5–10 seconds.
          </section>
        )}

        {view.status === "error" && (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-900"
          >
            <h2 className="font-semibold">
              {ERROR_TITLES[view.code] ?? "Error"}
            </h2>
            <p className="mt-1 text-sm">{view.message}</p>
          </section>
        )}

        {view.status === "success" && (
          <article className="space-y-6">
            {/* Profile Header */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {view.profile.photoUrl ? (
                  <img
                    src={view.profile.photoUrl}
                    alt={view.profile.fullName}
                    className="h-20 w-20 shrink-0 rounded-full border border-slate-200 object-cover sm:h-24 sm:w-24"
                  />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xl font-semibold text-slate-600 sm:h-24 sm:w-24">
                    {view.profile.fullName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className="break-words text-xl font-bold sm:text-2xl">
                    {view.profile.fullName}
                  </h2>
                  {view.profile.headline && (
                    <p className="break-words text-sm text-slate-700 sm:text-base">
                      {view.profile.headline}
                    </p>
                  )}
                  {view.profile.location && (
                    <p className="text-sm text-slate-500">
                      {view.profile.location}
                    </p>
                  )}
                  {view.profile.linkedinUrl && (
                    <a
                      href={view.profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block pt-1 text-sm font-medium text-blue-600 hover:underline"
                    >
                      Open on LinkedIn ↗
                    </a>
                  )}
                </div>
              </div>

              {view.profile.about && (
                <p className="mt-4 whitespace-pre-line break-words border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
                  {view.profile.about}
                </p>
              )}
            </section>

            {/* Experience */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">Experience</h3>
              {view.profile.experience.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No experience listed.
                </p>
              ) : (
                <ul className="mt-4 space-y-5">
                  {view.profile.experience.map((exp, idx) => (
                    <li
                      key={`${exp.company}-${exp.title}-${idx}`}
                      className="flex gap-3 border-b border-slate-100 pb-5 last:border-b-0 last:pb-0"
                    >
                      {exp.companyLogoUrl && (
                        <img
                          src={exp.companyLogoUrl}
                          alt={exp.company}
                          className="h-10 w-10 shrink-0 rounded-md border border-slate-200 object-contain"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="break-words font-medium text-slate-900">
                          {exp.title}
                        </p>
                        <p className="break-words text-sm text-slate-700">
                          {exp.company}
                        </p>
                        {(exp.startDate || exp.endDate || exp.duration) && (
                          <p className="text-xs text-slate-500">
                            {[exp.startDate, exp.endDate]
                              .filter(Boolean)
                              .join(" – ")}
                            {exp.duration ? ` · ${exp.duration}` : ""}
                          </p>
                        )}
                        {exp.location && (
                          <p className="text-xs text-slate-500">
                            {exp.location}
                          </p>
                        )}
                        {exp.description && (
                          <p className="whitespace-pre-line break-words pt-1 text-sm text-slate-600">
                            {exp.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Education */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">Education</h3>
              {view.profile.education.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No education listed.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {view.profile.education.map((edu, idx) => (
                    <li
                      key={`${edu.school}-${idx}`}
                      className="flex gap-3 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                    >
                      {edu.schoolLogoUrl && (
                        <img
                          src={edu.schoolLogoUrl}
                          alt={edu.school}
                          className="h-10 w-10 shrink-0 rounded-md border border-slate-200 object-contain"
                        />
                      )}
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="break-words font-medium text-slate-900">
                          {edu.school}
                        </p>
                        {(edu.degree || edu.fieldOfStudy) && (
                          <p className="break-words text-sm text-slate-700">
                            {[edu.degree, edu.fieldOfStudy]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        {edu.period && (
                          <p className="text-xs text-slate-500">{edu.period}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Skills */}
            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">Skills</h3>
              {view.profile.skills.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No skills listed.</p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {view.profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-800 sm:text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </section>
          </article>
        )}
      </div>
    </main>
  );
}