import { after, NextResponse } from "next/server";

import { scoreAndPersistCandidate } from "@/lib/ai";
import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { DEFAULT_TENANT_SLUG } from "@/lib/constants";
import { connectToDatabase } from "@/lib/mongodb";
import {
  serializeCandidate,
  serializeJob,
  serializeTenant,
} from "@/lib/serialize";
import { emptyCandidatesByStage } from "@/lib/stages";
import { formatRelativeTime } from "@/lib/time";
import { CANDIDATE_STATUS, CandidateModel, type CandidateStatus } from "@/models/candidate";
import { JobModel } from "@/models/job";

const avatarColors = [
  "bg-rose-100 text-rose-600",
  "bg-amber-100 text-amber-600",
  "bg-sky-100 text-sky-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-pink-100 text-pink-600",
];

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export async function GET(request: Request) {
  try {
    const { tenant } = await requireUserPermission("applications.manage");

    const { searchParams } = new URL(request.url);
    const jobIdFilter = searchParams.get("jobId");

    await connectToDatabase();

    const jobQuery: Record<string, unknown> = { tenantId: String(tenant._id) };
    if (jobIdFilter) {
      jobQuery._id = jobIdFilter;
    }

    const jobs = await JobModel.find(jobQuery).sort({ createdAt: -1 });
    const candidates = await CandidateModel.find({
      tenantId: String(tenant._id),
    }).sort({ createdAt: -1 });

    const pipelines = jobs.map((job, index) => {
      const grouped = emptyCandidatesByStage();
      const jobCandidates = candidates.filter(
        (candidate) => candidate.jobId === String(job._id),
      );

      for (const [candidateIndex, candidate] of jobCandidates.entries()) {
        const serialized = serializeCandidate(candidate);
        grouped[candidate.status].push({
          ...serialized,
          initials: getInitials(candidate.name),
          avatarColor:
            avatarColors[(index + candidateIndex) % avatarColors.length],
          appliedAgo: formatRelativeTime(candidate.createdAt),
        });
      }

      return {
        id: String(job._id),
        title: job.title,
        team: job.team || "General",
        slug: job.slug,
        tenantSlug: tenant.slug || DEFAULT_TENANT_SLUG,
        initials: job.title.charAt(0).toUpperCase(),
        color: avatarColors[index % avatarColors.length],
        candidates: grouped,
      };
    });

    return NextResponse.json({
      tenant: serializeTenant(tenant),
      pipelines,
      jobs: jobs.map((job) => serializeJob(job)),
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function POST(request: Request) {
  try {
    const { user, tenant } = await requireUserPermission("applications.manage");

    const body = (await request.json()) as {
      jobId?: string;
      name?: string;
      firstName?: string;
      lastName?: string;
      email?: string;
      phone?: string;
      phoneCountryCode?: string;
      linkedinUrl?: string;
      preferredLocations?: string[];
      expectedSalary?: number | null;
      salaryCurrency?: string;
      salaryPeriod?: string;
      department?: string;
      role?: string;
      tags?: string[];
      rating?: number;
      status?: string;
      notes?: string;
    };

    const firstName = body.firstName?.trim() ?? "";
    const lastName = body.lastName?.trim() ?? "";
    const name =
      body.name?.trim() ||
      `${firstName} ${lastName}`.trim() ||
      "";

    if (!body.jobId || !name || !body.email?.trim()) {
      return NextResponse.json(
        { message: "Job, name, and email are required." },
        { status: 400 },
      );
    }

    if (body.status && !CANDIDATE_STATUS.includes(body.status as never)) {
      return NextResponse.json(
        { message: "Invalid pipeline status." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const tenantId = String(tenant._id);
    const job = await JobModel.findOne({ _id: body.jobId, tenantId });

    if (!job) {
      return NextResponse.json({ message: "Job not found." }, { status: 404 });
    }

    const email = body.email.trim().toLowerCase();
    const existing = await CandidateModel.findOne({ jobId: body.jobId, email });

    if (existing) {
      return NextResponse.json(
        { message: "A candidate with this email is already on this job." },
        { status: 409 },
      );
    }

    const candidate = await CandidateModel.create({
      jobId: body.jobId,
      tenantId,
      name,
      firstName,
      lastName,
      email,
      phone: body.phone?.trim() ?? "",
      phoneCountryCode: body.phoneCountryCode?.trim() ?? "",
      linkedinUrl: body.linkedinUrl?.trim() ?? "",
      preferredLocations: Array.isArray(body.preferredLocations)
        ? body.preferredLocations.map((l) => String(l).trim()).filter(Boolean)
        : [],
      expectedSalary:
        typeof body.expectedSalary === "number" ? body.expectedSalary : null,
      salaryCurrency: body.salaryCurrency?.trim() ?? "",
      salaryPeriod:
        body.salaryPeriod?.trim().toLowerCase() === "monthly"
          ? "monthly"
          : "yearly",
      department: body.department?.trim() ?? (job.team || ""),
      role: body.role?.trim() ?? "",
      tags: Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean)
        : [],
      rating:
        typeof body.rating === "number"
          ? Math.max(0, Math.min(5, Math.round(body.rating)))
          : 0,
      comments: [],
      nurtured: false,
      meetingAt: "",
      resumeUrl: "",
      status: (body.status ?? "applied") as CandidateStatus,
      source: "manual",
      addedBy: String(user._id),
      notes: body.notes?.trim() ?? "",
    });

    const candidateId = String(candidate._id);
    if (!(typeof body.rating === "number" && body.rating > 0)) {
      after(() => {
        void scoreAndPersistCandidate(candidateId).catch((error) => {
          console.error("[match-score] failed after manual candidate add", error);
        });
      });
    }

    return NextResponse.json(
      {
        message: "Candidate added successfully.",
        candidate: serializeCandidate(candidate),
      },
      { status: 201 },
    );
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
