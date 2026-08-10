import { after, NextResponse } from "next/server";

import {
  extractAndPersistResumeSkills,
  scoreAndPersistCandidate,
} from "@/lib/ai";
import {
  getFieldMode,
  mergeJobSettings,
  resolveScreeningQuestions,
  salaryMaxForCurrency,
  type ScreeningQuestion,
} from "@/lib/job-settings";
import { connectToDatabase } from "@/lib/mongodb";
import { getR2KeyFromPublicUrl } from "@/lib/r2";
import { getTenantBySlug, isTenantActive } from "@/lib/tenant";
import {
  saveAdditionalFile,
  saveResumeFile,
  saveVideoFile,
} from "@/lib/uploads";
import { CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";

function clampNumber(value: number | null, min: number, max: number) {
  if (value == null || !Number.isFinite(value)) return null;
  return Math.min(max, Math.max(min, Math.round(value)));
}

function isTrustedR2Url(url: string) {
  return Boolean(getR2KeyFromPublicUrl(url));
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(formData: FormData, key: string): number | null {
  const raw = readString(formData, key);
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function parseJsonObject(raw: string): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    /* ignore */
  }
  return {};
}

function parseStringArray(raw: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed.map(String).map((item) => item.trim()).filter(Boolean);
    }
  } catch {
    /* ignore */
  }
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateScreeningAnswers(
  questions: ScreeningQuestion[],
  answers: Record<string, unknown>,
) {
  for (const question of questions) {
    if (!question.required) continue;
    const value = answers[question.id];

    if (question.type === "multi_choice") {
      if (!Array.isArray(value) || value.length === 0) {
        return `Please answer: ${question.label}`;
      }
      continue;
    }

    if (question.type === "range") {
      if (value === undefined || value === null || value === "") {
        return `Please answer: ${question.label}`;
      }
      continue;
    }

    if (question.type === "video") {
      continue;
    }

    if (value === undefined || value === null || String(value).trim() === "") {
      return `Please answer: ${question.label}`;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const jobId = readString(formData, "jobId");
    const tenantSlug = readString(formData, "tenantSlug");
    const firstName = readString(formData, "firstName");
    const lastName = readString(formData, "lastName");
    const legacyName = readString(formData, "name");
    const name =
      [firstName, lastName].filter(Boolean).join(" ").trim() || legacyName;
    const email = readString(formData, "email");
    const phone = readString(formData, "phone");
    const phoneCountryCode = readString(formData, "phoneCountryCode");
    const linkedinUrl = readString(formData, "linkedinUrl");
    const coverLetter = readString(formData, "coverLetter");
    const resumeFile = formData.get("resume");
    const resumeUrlFromClient = readString(formData, "resumeUrl");
    const videoFile = formData.get("video");
    const screeningAnswers = parseJsonObject(
      readString(formData, "screeningAnswers"),
    );
    const preferredLocations = parseStringArray(
      readString(formData, "preferredLocations"),
    );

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

    const settings = mergeJobSettings(
      job.settings as Parameters<typeof mergeJobSettings>[0],
    );
    const screeningQuestions = resolveScreeningQuestions(settings, {
      location: job.location,
      salaryRange: job.salaryRange,
    });

    const screeningError = validateScreeningAnswers(
      screeningQuestions,
      screeningAnswers,
    );
    if (screeningError) {
      return NextResponse.json({ message: screeningError }, { status: 400 });
    }

    const resumeMode = getFieldMode(settings, "resume");
    const phoneMode = getFieldMode(settings, "phone");
    const coverLetterMode = getFieldMode(settings, "coverLetter");
    const additionalMode = getFieldMode(settings, "additionalFiles");

    if (phoneMode === "mandatory" && !phone) {
      return NextResponse.json(
        { message: "Phone number is required." },
        { status: 400 },
      );
    }

    if (coverLetterMode === "mandatory" && !coverLetter) {
      return NextResponse.json(
        { message: "Cover letter is required." },
        { status: 400 },
      );
    }

    const hasResumeFile = resumeFile instanceof File && resumeFile.size > 0;
    const hasTrustedResumeUrl =
      Boolean(resumeUrlFromClient) && isTrustedR2Url(resumeUrlFromClient);

    if (resumeUrlFromClient && !hasTrustedResumeUrl) {
      return NextResponse.json(
        { message: "Invalid resume URL." },
        { status: 400 },
      );
    }

    if (resumeMode === "mandatory" && !hasResumeFile && !hasTrustedResumeUrl) {
      return NextResponse.json(
        { message: "Resume / CV is required." },
        { status: 400 },
      );
    }

    const existing = await CandidateModel.findOne({ jobId, email });
    if (existing) {
      return NextResponse.json(
        { message: "You have already applied for this role." },
        { status: 409 },
      );
    }

    const resumeUrl = hasTrustedResumeUrl
      ? resumeUrlFromClient
      : hasResumeFile
        ? await saveResumeFile(resumeFile as File)
        : "";

    const additionalFileUrls: string[] = [];
    if (additionalMode !== "off") {
      const additionalFiles = formData.getAll("additionalFiles");
      for (const file of additionalFiles) {
        if (file instanceof File && file.size > 0) {
          additionalFileUrls.push(await saveAdditionalFile(file));
        }
      }
      if (additionalMode === "mandatory" && additionalFileUrls.length === 0) {
        return NextResponse.json(
          { message: "Please upload at least one additional file." },
          { status: 400 },
        );
      }
    }

    let videoUrl = "";
    if (videoFile instanceof File && videoFile.size > 0) {
      videoUrl = await saveVideoFile(videoFile);
    }

    const workAuthRaw = screeningAnswers.work_authorization;
    const workAuthorized =
      workAuthRaw === true ||
      workAuthRaw === "yes" ||
      workAuthRaw === "Yes"
        ? true
        : workAuthRaw === false ||
            workAuthRaw === "no" ||
            workAuthRaw === "No"
          ? false
          : null;

    const experienceQuestion = screeningQuestions.find(
      (q) => q.id === "years_experience",
    );
    const salaryQuestion = screeningQuestions.find(
      (q) => q.id === "expected_salary",
    );
    const salaryCurrency =
      readString(formData, "salaryCurrency") ||
      (typeof screeningAnswers.salary_currency === "string"
        ? screeningAnswers.salary_currency
        : "") ||
      salaryQuestion?.unit ||
      "";

    const salaryPeriodRaw =
      readString(formData, "salaryPeriod") ||
      (typeof screeningAnswers.salary_period === "string"
        ? screeningAnswers.salary_period
        : "yearly");
    const salaryPeriod =
      salaryPeriodRaw === "monthly" ? "monthly" : "yearly";

    const yearsExperience = clampNumber(
      typeof screeningAnswers.years_experience === "number"
        ? screeningAnswers.years_experience
        : readNumber(formData, "yearsExperience"),
      experienceQuestion?.min ?? 0,
      experienceQuestion?.max ?? 30,
    );

    const expectedSalary = clampNumber(
      typeof screeningAnswers.expected_salary === "number"
        ? screeningAnswers.expected_salary
        : readNumber(formData, "expectedSalary"),
      salaryQuestion?.min ?? 0,
      salaryMaxForCurrency(salaryCurrency || "USD"),
    );

    const educationSelection =
      typeof screeningAnswers.education_selection === "string"
        ? screeningAnswers.education_selection
        : typeof screeningAnswers.education === "string"
          ? screeningAnswers.education
          : "";
    const educationOther =
      typeof screeningAnswers.education_other === "string"
        ? screeningAnswers.education_other.trim()
        : "";
    const education =
      educationSelection === "Other" && educationOther
        ? educationOther
        : typeof screeningAnswers.education === "string"
          ? screeningAnswers.education
          : readString(formData, "education");

    const locationsFromAnswers = Array.isArray(
      screeningAnswers.preferred_locations,
    )
      ? screeningAnswers.preferred_locations.map(String)
      : preferredLocations;

    if (videoUrl) {
      screeningAnswers.video_intro = videoUrl;
    }

    const candidate = await CandidateModel.create({
      jobId,
      tenantId: String(tenant._id),
      name,
      firstName,
      lastName,
      email,
      phone,
      phoneCountryCode,
      linkedinUrl,
      coverLetter,
      resumeUrl,
      additionalFileUrls,
      videoUrl,
      yearsExperience,
      expectedSalary,
      salaryCurrency,
      salaryPeriod,
      education,
      workAuthorized,
      preferredLocations: locationsFromAnswers,
      screeningAnswers,
      skills: [],
      tags: [],
      status: "applied",
      source: "application",
    });

    const candidateId = String(candidate._id);
    after(() => {
      void (async () => {
        try {
          await extractAndPersistResumeSkills(candidateId);
          await scoreAndPersistCandidate(candidateId);
        } catch (error) {
          console.error(
            "[match-score] failed after application submit",
            error,
          );
        }
      })();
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
