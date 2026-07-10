import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { saveResumeFile } from "@/lib/uploads";
import { getTenantBySlug, isTenantActive } from "@/lib/tenant";
import { CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const jobId = readString(formData, "jobId");
    const tenantSlug = readString(formData, "tenantSlug");
    const name = readString(formData, "name");
    const email = readString(formData, "email");
    const phone = readString(formData, "phone");
    const resumeFile = formData.get("resume");

    if (!jobId || !tenantSlug || !name || !email) {
      return NextResponse.json(
        { message: "Missing required fields." },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const tenant = await getTenantBySlug(tenantSlug, { includeDeactivated: true });
    if (!tenant) {
      return NextResponse.json(
        { message: "Company not found." },
        { status: 404 },
      );
    }

    if (!isTenantActive(tenant)) {
      return NextResponse.json(
        { message: "This company is not accepting applications." },
        { status: 403 },
      );
    }

    const job = await JobModel.findOne({
      _id: jobId,
      tenantId: String(tenant._id),
      status: "published",
    });

    if (!job) {
      return NextResponse.json(
        { message: "This role is not accepting applications." },
        { status: 404 },
      );
    }

    const existing = await CandidateModel.findOne({ jobId, email });
    if (existing) {
      return NextResponse.json(
        { message: "You have already applied for this role." },
        { status: 409 },
      );
    }

    const resumeUrl =
      resumeFile instanceof File ? await saveResumeFile(resumeFile) : "";

    await CandidateModel.create({
      jobId,
      tenantId: String(tenant._id),
      name,
      email,
      phone,
      resumeUrl,
      status: "applied",
    });

    return NextResponse.json(
      { message: "Application submitted successfully." },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    return NextResponse.json(
      { message: "Failed to submit application.", error: message },
      { status: 500 },
    );
  }
}
