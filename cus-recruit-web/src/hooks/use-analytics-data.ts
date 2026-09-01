"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildAnalyticsSnapshot,
  flattenCandidatesFromPipelines,
  type AnalyticsSnapshot,
  type DateRangeKey,
  type FlatCandidate,
} from "@/lib/analytics";
import { DATE_RANGE_OPTIONS } from "@/lib/analytics";
import type { JobPipeline, JobWithCounts, TeamMember } from "@/lib/types";

export function useAnalyticsData(range: DateRangeKey) {
  const [jobs, setJobs] = useState<JobWithCounts[]>([]);
  const [candidates, setCandidates] = useState<FlatCandidate[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [jobsRes, candidatesRes, teamRes] = await Promise.all([
        fetch("/api/jobs"),
        fetch("/api/candidates"),
        fetch("/api/team"),
      ]);

      const jobsData = (await jobsRes.json()) as {
        jobs?: JobWithCounts[];
        message?: string;
      };

      if (!jobsRes.ok) {
        throw new Error(jobsData.message ?? "Failed to load jobs.");
      }

      const loadedJobs = jobsData.jobs ?? [];
      setJobs(loadedJobs);

      let flat: FlatCandidate[] = [];
      if (candidatesRes.ok) {
        const candidatesData = (await candidatesRes.json()) as {
          pipelines?: JobPipeline[];
        };
        flat = flattenCandidatesFromPipelines(
          (candidatesData.pipelines ?? []).map((p) => ({
            id: p.id,
            title: p.title,
            candidates: p.candidates,
          })),
          loadedJobs,
        );
      } else {
        // Fallback: reconstruct minimal candidates from stageCounts (no names)
        flat = loadedJobs.flatMap((job) =>
          (Object.entries(job.stageCounts) as [FlatCandidate["status"], number][]).flatMap(
            ([status, count]) =>
              Array.from({ length: count }, (_, i) => ({
                id: `${job.id}-${status}-${i}`,
                jobId: job.id,
                tenantId: job.tenantId,
                name: "Candidate",
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                phoneCountryCode: "",
                linkedinUrl: "",
                coverLetter: "",
                resumeUrl: "",
                additionalFileUrls: [],
                videoUrl: "",
                yearsExperience: null,
                expectedSalary: null,
                salaryCurrency: "",
                salaryPeriod: "yearly",
                education: "",
                workAuthorized: null,
                preferredLocations: [],
                screeningAnswers: {},
                skills: [],
                tags: [],
                rating: 0,
                matchScore: null,
                matchScoreReason: "",
                scoredAt: null,
                status,
                source: "application" as const,
                notes: "",
                createdAt: job.createdAt,
                jobTitle: job.title,
                recruiter: job.recruiter,
              })),
          ),
        );
      }
      setCandidates(flat);

      if (teamRes.ok) {
        const teamData = (await teamRes.json()) as { team?: TeamMember[] };
        setTeam(teamData.team ?? []);
      } else {
        setTeam([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics.");
      setJobs([]);
      setCandidates([]);
      setTeam([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const rangeDays =
    DATE_RANGE_OPTIONS.find((o) => o.key === range)?.days ?? 28;

  const snapshot: AnalyticsSnapshot | null = useMemo(() => {
    if (isLoading) return null;
    return buildAnalyticsSnapshot({
      jobs,
      candidates,
      team,
      rangeDays,
    });
  }, [jobs, candidates, team, rangeDays, isLoading]);

  return { snapshot, isLoading, error, reload: load };
}
