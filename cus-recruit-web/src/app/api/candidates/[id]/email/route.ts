import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { sendCandidateEmail } from "@/lib/email";
import { connectToDatabase } from "@/lib/mongodb";
import { getR2KeyFromPublicUrl, isTenantOwnedR2Url } from "@/lib/r2";
import {
  fillDocumentTemplate,
  normalizeDocumentTemplates,
} from "@/lib/tenant-templates";
import { CandidateModel } from "@/models/candidate";
import { JobModel } from "@/models/job";
import { TenantModel } from "@/models/tenant";

interface RouteContext {
  params: Promise<{ id: string }>;
}

type IncomingAttachment = {
  filename?: string;
  contentType?: string;
  url?: string;
  content?: string;
  documentTemplateId?: string;
};

const MAX_ATTACHMENTS = 8;
const MAX_INLINE_CONTENT_CHARS = 200_000;

export async function POST(request: Request, context: RouteContext) {
  try {
    const { tenant, user } = await requireUserPermission("applications.manage");
    const { id } = await context.params;

    const body = (await request.json()) as {
      to?: string;
      subject?: string;
      body?: string;
      templateId?: string;
      attachments?: IncomingAttachment[];
    };

    const to = body.to?.trim().toLowerCase();
    const subject = body.subject?.trim();
    const messageBody = body.body?.trim();

    if (!to || !subject || !messageBody) {
      return NextResponse.json(
        { message: "To, subject, and body are required." },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      return NextResponse.json({ message: "Invalid email address." }, { status: 400 });
    }

    const incoming = Array.isArray(body.attachments) ? body.attachments : [];
    if (incoming.length > MAX_ATTACHMENTS) {
      return NextResponse.json(
        { message: `You can attach up to ${MAX_ATTACHMENTS} files.` },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const tenantId = String(tenant._id);
    const candidate = await CandidateModel.findOne({ _id: id, tenantId });
    if (!candidate) {
      return NextResponse.json({ message: "Candidate not found." }, { status: 404 });
    }

    let jobTitle = candidate.role || "the open role";
    if (candidate.jobId) {
      const job = await JobModel.findOne({ _id: candidate.jobId, tenantId }).select("title");
      if (job?.title) jobTitle = job.title;
    }

    const freshTenant = await TenantModel.findById(tenant._id).select(
      "name documentTemplates",
    );
    const documentTemplates = normalizeDocumentTemplates(
      freshTenant?.documentTemplates,
    );

    const templateVars = {
      candidateName: candidate.name,
      jobTitle,
      companyName: freshTenant?.name || tenant.name,
      senderName: user.name,
    };

    const attachments: Array<{
      filename: string;
      content?: string | Buffer;
      path?: string;
      contentType?: string;
    }> = [];

    for (const item of incoming) {
      if (item.documentTemplateId) {
        const doc = documentTemplates.find(
          (template) => template.id === item.documentTemplateId && template.enabled,
        );
        if (!doc) {
          return NextResponse.json(
            { message: "One of the selected document templates was not found." },
            { status: 400 },
          );
        }

        if (doc.fileUrl) {
          const key = getR2KeyFromPublicUrl(doc.fileUrl);
          const allowed =
            Boolean(key) &&
            (isTenantOwnedR2Url(doc.fileUrl, tenantId) ||
              /^(tenant-docs|email-attachments|tenant-logos)\//.test(key!));
          if (!allowed) {
            return NextResponse.json(
              { message: "Document template file is invalid for this company." },
              { status: 400 },
            );
          }
          attachments.push({
            filename: doc.fileName || `${doc.label}.pdf`,
            path: doc.fileUrl,
            contentType: doc.mimeType || undefined,
          });
          continue;
        }

        const filled = fillDocumentTemplate(doc.content, templateVars);
        attachments.push({
          filename: doc.fileName || `${doc.label.replace(/\s+/g, "_")}.txt`,
          content: filled,
          contentType: doc.mimeType || "text/plain",
        });
        continue;
      }

      const filename = item.filename?.trim();
      if (!filename) {
        return NextResponse.json(
          { message: "Each attachment needs a filename." },
          { status: 400 },
        );
      }

      if (item.url) {
        if (!isTenantOwnedR2Url(item.url, tenantId)) {
          return NextResponse.json(
            {
              message:
                "Attachments must be uploaded in this company's workspace.",
            },
            { status: 400 },
          );
        }
        attachments.push({
          filename,
          path: item.url,
          contentType: item.contentType || undefined,
        });
        continue;
      }

      if (typeof item.content === "string") {
        if (item.content.length > MAX_INLINE_CONTENT_CHARS) {
          return NextResponse.json(
            { message: "An attachment is too large." },
            { status: 400 },
          );
        }
        attachments.push({
          filename,
          content: item.content,
          contentType: item.contentType || "text/plain",
        });
        continue;
      }

      return NextResponse.json(
        { message: "Invalid attachment payload." },
        { status: 400 },
      );
    }

    const result = await sendCandidateEmail({
      to,
      subject,
      body: messageBody,
      companyName: templateVars.companyName,
      candidateName: candidate.name,
      attachments,
    });

    return NextResponse.json({
      sent: result.sent,
      message: result.sent
        ? "Email sent successfully."
        : "Email previewed in server logs (SMTP not configured).",
      meta: {
        to,
        subject,
        templateId: body.templateId ?? null,
        jobTitle,
        sentBy: user.name,
        attachmentCount: attachments.length,
      },
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
