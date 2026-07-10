import { unlink } from "node:fs/promises";
import path from "node:path";

import { NextResponse } from "next/server";

import { ensurePlatformAdmin } from "@/lib/auth";
import { DEFAULT_TENANT_SLUG } from "@/lib/constants";
import { connectToDatabase } from "@/lib/mongodb";
import { slugify } from "@/lib/slug";
import { serializeTenant } from "@/lib/serialize";
import { getSession } from "@/lib/session";
import { CandidateModel } from "@/models/candidate";
import { InviteModel } from "@/models/invite";
import { JobModel } from "@/models/job";
import { TenantModel } from "@/models/tenant";
import { UserModel } from "@/models/user";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function requirePlatformAdminSession() {
  await ensurePlatformAdmin();
  const session = await getSession();

  if (!session || session.role !== "platform_admin") {
    return null;
  }

  return session;
}

async function deleteResumeFile(resumeUrl: string) {
  if (!resumeUrl.startsWith("/uploads/")) {
    return;
  }

  try {
    await unlink(path.join(process.cwd(), "public", resumeUrl));
  } catch {
    // File may already be missing.
  }
}

async function loadCompanyDetail(id: string) {
  await connectToDatabase();

  const tenant = await TenantModel.findById(id);
  if (!tenant) {
    return null;
  }

  const tenantId = String(tenant._id);

  const [admin, pendingInvites, members, jobs, applicationCount] =
    await Promise.all([
      UserModel.findOne({ tenantId, role: "tenant_admin" }),
      InviteModel.find({
        tenantId,
        acceptedAt: null,
        expiresAt: { $gt: new Date() },
      }),
      UserModel.find({
        tenantId,
        role: { $in: ["tenant_admin", "employee"] },
      }).sort({ createdAt: -1 }),
      JobModel.find({ tenantId }).sort({ createdAt: -1 }),
      CandidateModel.countDocuments({ tenantId }),
    ]);

  const inviteByEmail = new Map(
    pendingInvites.map((invite) => [invite.email, invite]),
  );

  const adminInvite = pendingInvites.find(
    (invite) => invite.role === "tenant_admin",
  );

  const candidatesByJob = await CandidateModel.aggregate<{
    _id: string;
    count: number;
  }>([
    { $match: { tenantId } },
    { $group: { _id: "$jobId", count: { $sum: 1 } } },
  ]);
  const applicationCountByJob = new Map(
    candidatesByJob.map((entry) => [entry._id, entry.count]),
  );

  const company = {
    ...serializeTenant(tenant),
    deactivatedAt: tenant.deactivatedAt ?? null,
    adminEmail: admin?.email ?? adminInvite?.email ?? null,
    adminName: admin?.name ?? adminInvite?.name ?? null,
    adminStatus: admin?.status ?? null,
    invitePending: Boolean(adminInvite),
  };

  const stats = {
    memberCount: members.length,
    jobCount: jobs.length,
    publishedJobCount: jobs.filter((job) => job.status === "published").length,
    applicationCount,
    pendingInvites: pendingInvites.length,
  };

  const memberSummaries = members.map((member) => ({
    id: String(member._id),
    name: member.name,
    email: member.email,
    role: member.role,
    status: member.status,
    invitePending:
      member.status === "invited" && inviteByEmail.has(member.email),
    createdAt: member.createdAt,
  }));

  const jobSummaries = jobs.map((job) => ({
    id: String(job._id),
    title: job.title,
    slug: job.slug,
    status: job.status,
    team: job.team,
    createdAt: job.createdAt,
    applicationCount: applicationCountByJob.get(String(job._id)) ?? 0,
  }));

  return { company, stats, members: memberSummaries, jobs: jobSummaries };
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await requirePlatformAdminSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const detail = await loadCompanyDetail(id);

    if (!detail) {
      return NextResponse.json({ message: "Company not found." }, { status: 404 });
    }

    return NextResponse.json(detail);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to load company.", error: message },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const session = await requirePlatformAdminSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      action?: "deactivate" | "reactivate";
      name?: string;
      slug?: string;
    };

    await connectToDatabase();

    const tenant = await TenantModel.findById(id);
    if (!tenant) {
      return NextResponse.json({ message: "Company not found." }, { status: 404 });
    }

    if (body.action === "deactivate" || body.action === "reactivate") {
      if (tenant.slug === DEFAULT_TENANT_SLUG) {
        return NextResponse.json(
          { message: "The default demo company cannot be deactivated." },
          { status: 400 },
        );
      }

      if (body.action === "deactivate") {
        if (tenant.status === "deactivated") {
          return NextResponse.json(
            { message: "Company is already deactivated." },
            { status: 400 },
          );
        }

        tenant.status = "deactivated";
        tenant.deactivatedAt = new Date();
        await tenant.save();

        await JobModel.updateMany(
          { tenantId: String(tenant._id), status: "published" },
          { status: "draft" },
        );

        return NextResponse.json({
          message: "Company deactivated successfully.",
          company: serializeTenant(tenant),
        });
      }

      if (tenant.status !== "deactivated") {
        return NextResponse.json(
          { message: "Company is already active." },
          { status: 400 },
        );
      }

      tenant.status = "active";
      tenant.deactivatedAt = null;
      await tenant.save();

      return NextResponse.json({
        message: "Company reactivated successfully.",
        company: serializeTenant(tenant),
      });
    }

    const name = body.name?.trim();
    const slug = body.slug?.trim().toLowerCase();

    if (!name && !slug) {
      return NextResponse.json(
        { message: "Provide a name or slug to update." },
        { status: 400 },
      );
    }

    if (name) {
      tenant.name = name;
    }

    if (slug) {
      if (tenant.slug === DEFAULT_TENANT_SLUG) {
        return NextResponse.json(
          { message: "The default demo company slug cannot be changed." },
          { status: 400 },
        );
      }

      const normalizedSlug = slugify(slug);
      if (!normalizedSlug) {
        return NextResponse.json(
          { message: "Slug must contain letters or numbers." },
          { status: 400 },
        );
      }

      if (normalizedSlug !== tenant.slug) {
        const slugTaken = await TenantModel.findOne({ slug: normalizedSlug });
        if (slugTaken) {
          return NextResponse.json(
            { message: "This company URL slug is already taken." },
            { status: 409 },
          );
        }

        tenant.slug = normalizedSlug;
      }
    }

    await tenant.save();

    const detail = await loadCompanyDetail(id);

    return NextResponse.json({
      message: "Company updated successfully.",
      ...detail,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to update company.", error: message },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const session = await requirePlatformAdminSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as { confirmName?: string };

    await connectToDatabase();

    const tenant = await TenantModel.findById(id);
    if (!tenant) {
      return NextResponse.json({ message: "Company not found." }, { status: 404 });
    }

    if (tenant.slug === DEFAULT_TENANT_SLUG) {
      return NextResponse.json(
        { message: "The default demo company cannot be deleted." },
        { status: 400 },
      );
    }

    if (body.confirmName?.trim() !== tenant.name) {
      return NextResponse.json(
        { message: "Company name confirmation does not match." },
        { status: 400 },
      );
    }

    const tenantId = String(tenant._id);

    const candidates = await CandidateModel.find({ tenantId });
    await Promise.all(
      candidates.map((candidate) => deleteResumeFile(candidate.resumeUrl)),
    );

    await Promise.all([
      UserModel.deleteMany({ tenantId }),
      InviteModel.deleteMany({ tenantId }),
      CandidateModel.deleteMany({ tenantId }),
      JobModel.deleteMany({ tenantId }),
    ]);

    await TenantModel.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Company and all related data deleted permanently.",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to delete company.", error: message },
      { status: 500 },
    );
  }
}
