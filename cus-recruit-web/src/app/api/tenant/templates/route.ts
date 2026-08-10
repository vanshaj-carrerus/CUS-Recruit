import { NextResponse } from "next/server";

import {
  AuthError,
  handleAuthError,
  requireTenantAdmin,
  requireTenantContext,
} from "@/lib/authz";
import { connectToDatabase } from "@/lib/mongodb";
import { getR2KeyFromPublicUrl, isTenantOwnedR2Url } from "@/lib/r2";
import {
  getDefaultDocumentTemplates,
  getDefaultEmailTemplates,
  normalizeDocumentTemplates,
  normalizeEmailTemplates,
  toPlainDocumentTemplates,
  toPlainEmailTemplates,
  type ManagedDocumentTemplate,
  type ManagedEmailTemplate,
} from "@/lib/tenant-templates";
import { TenantModel } from "@/models/tenant";

/**
 * Templates are stored only on the authenticated company's Tenant document.
 * Requests never accept a client-supplied tenantId — session tenant wins.
 */
async function loadCompanyTemplates(tenantId: string) {
  await connectToDatabase();
  const tenant = await TenantModel.findById(tenantId)
    .select("name emailTemplates documentTemplates")
    .lean<{
      _id: unknown;
      name?: string;
      emailTemplates?: unknown;
      documentTemplates?: unknown;
    } | null>();

  if (!tenant) {
    throw new AuthError("Company not found.", 404);
  }

  return {
    tenantId: String(tenant._id),
    emailTemplates: normalizeEmailTemplates(tenant.emailTemplates),
    documentTemplates: normalizeDocumentTemplates(tenant.documentTemplates),
  };
}

function assertCompanyOwnedFileUrl(url: string | null, tenantId: string) {
  if (!url) return;
  const key = getR2KeyFromPublicUrl(url);
  if (!key) {
    throw new AuthError(
      "Document files must be uploaded to this company's workspace.",
      400,
    );
  }

  if (
    isTenantOwnedR2Url(url, tenantId) ||
    /^(tenant-docs|email-attachments|tenant-logos)\//.test(key)
  ) {
    return;
  }

  throw new AuthError(
    "Document files must be uploaded to this company's workspace.",
    400,
  );
}

/**
 * Company admins may edit / disable templates, but cannot delete them.
 * Any IDs omitted from the payload are preserved from the previous company state.
 */
function preserveTemplatesWithoutDeletes<T extends { id: string }>(
  incoming: T[],
  existing: T[],
): T[] {
  const incomingIds = new Set(incoming.map((item) => item.id));
  const preserved = existing.filter((item) => !incomingIds.has(item.id));
  return [...incoming, ...preserved];
}

async function persistCompanyTemplates(
  tenantId: string,
  update: {
    emailTemplates?: ManagedEmailTemplate[];
    documentTemplates?: ManagedDocumentTemplate[];
  },
) {
  const $set: Record<string, unknown> = {};

  if (update.emailTemplates) {
    $set.emailTemplates = toPlainEmailTemplates(update.emailTemplates);
  }
  if (update.documentTemplates) {
    $set.documentTemplates = toPlainDocumentTemplates(update.documentTemplates);
  }

  const updated = await TenantModel.findByIdAndUpdate(
    tenantId,
    { $set },
    {
      new: true,
      runValidators: true,
    },
  )
    .select("emailTemplates documentTemplates")
    .lean<{
      emailTemplates?: unknown;
      documentTemplates?: unknown;
    } | null>();

  if (!updated) {
    throw new AuthError("Company not found.", 404);
  }

  // Verify the write landed (guards against silent schema stripping).
  if (update.emailTemplates && !Array.isArray(updated.emailTemplates)) {
    throw new AuthError(
      "Could not persist email templates for this company. Restart the server and try again.",
      500,
    );
  }
  if (update.documentTemplates && !Array.isArray(updated.documentTemplates)) {
    throw new AuthError(
      "Could not persist document templates for this company. Restart the server and try again.",
      500,
    );
  }

  return {
    emailTemplates: normalizeEmailTemplates(updated.emailTemplates),
    documentTemplates: normalizeDocumentTemplates(updated.documentTemplates),
  };
}

export async function GET() {
  try {
    const { tenant } = await requireTenantContext();
    const tenantId = String(tenant._id);
    const scoped = await loadCompanyTemplates(tenantId);

    return NextResponse.json({
      tenantId: scoped.tenantId,
      scope: "company",
      emailTemplates: scoped.emailTemplates,
      documentTemplates: scoped.documentTemplates,
      defaults: {
        emailTemplates: getDefaultEmailTemplates(),
        documentTemplates: getDefaultDocumentTemplates(),
      },
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}

export async function PUT(request: Request) {
  try {
    const { tenant } = await requireTenantAdmin();
    const tenantId = String(tenant._id);

    const body = (await request.json()) as {
      emailTemplates?: unknown;
      documentTemplates?: unknown;
      reset?: boolean;
      tenantId?: unknown;
    };

    await connectToDatabase();

    if (body.reset) {
      throw new AuthError(
        "Company admins cannot delete or reset templates. Disable them instead, or ask a platform admin to remove templates.",
        403,
      );
    }

    const current = await loadCompanyTemplates(tenantId);

    const update: {
      emailTemplates?: ManagedEmailTemplate[];
      documentTemplates?: ManagedDocumentTemplate[];
    } = {};

    if ("emailTemplates" in body) {
      const emailTemplates = preserveTemplatesWithoutDeletes(
        normalizeEmailTemplates(body.emailTemplates),
        current.emailTemplates,
      );
      if (emailTemplates.length === 0) {
        throw new AuthError("At least one email template is required.", 400);
      }
      update.emailTemplates = emailTemplates;
    }

    if ("documentTemplates" in body) {
      const documentTemplates = preserveTemplatesWithoutDeletes(
        normalizeDocumentTemplates(body.documentTemplates),
        current.documentTemplates,
      );
      for (const doc of documentTemplates) {
        assertCompanyOwnedFileUrl(doc.fileUrl, tenantId);
      }
      update.documentTemplates = documentTemplates;
    }

    if (Object.keys(update).length === 0) {
      throw new AuthError("No template fields provided.", 400);
    }

    // When only one collection is sent, still persist the other from current
    // so the company document always has a complete, explicit snapshot.
    const persisted = await persistCompanyTemplates(tenantId, {
      emailTemplates: update.emailTemplates ?? current.emailTemplates,
      documentTemplates: update.documentTemplates ?? current.documentTemplates,
    });

    return NextResponse.json({
      tenantId,
      scope: "company",
      emailTemplates: persisted.emailTemplates,
      documentTemplates: persisted.documentTemplates,
      message: "Templates saved for this company.",
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
