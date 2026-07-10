import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { serializeCareerSite } from "@/lib/career-site/serialize";
import { connectToDatabase } from "@/lib/mongodb";
import { CareerSiteModel } from "@/models/careerSite";

export async function POST() {
  try {
    const { tenant } = await requireUserPermission("career_site.manage");
    await connectToDatabase();

    const site = await CareerSiteModel.findOne({ tenantId: String(tenant._id) });
    if (!site) {
      return NextResponse.json({ message: "Career site not found." }, { status: 404 });
    }

    site.set("published", {
      pages: site.draft.pages,
      theme: site.draft.theme,
      updatedAt: new Date(),
    });
    site.status = "published";
    await site.save();

    return NextResponse.json({
      message: "Career site published.",
      site: serializeCareerSite(site),
      publicUrl: `/careers/${tenant.slug}`,
    });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
