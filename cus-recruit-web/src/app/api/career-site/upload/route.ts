import { NextResponse } from "next/server";

import { handleAuthError, requireUserPermission } from "@/lib/authz";
import { saveResumeFile } from "@/lib/uploads";

export async function POST(request: Request) {
  try {
    await requireUserPermission("career_site.manage");

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "A valid image file is required." },
        { status: 400 },
      );
    }

    const url = await saveResumeFile(file);

    return NextResponse.json({ url });
  } catch (error) {
    const { message, status } = handleAuthError(error);
    return NextResponse.json({ message }, { status });
  }
}
