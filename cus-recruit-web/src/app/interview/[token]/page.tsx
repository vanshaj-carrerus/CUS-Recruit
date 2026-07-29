import Image from "next/image";
import Link from "next/link";

import { InterviewThemeShell } from "@/components/interview/interview-theme-shell";
import { ZoomInterviewLobby } from "@/components/interview/zoom-interview-lobby";
import { connectToDatabase } from "@/lib/mongodb";
import { InterviewModel } from "@/models/interview";
import { TenantModel } from "@/models/tenant";

interface InterviewPageProps {
  params: Promise<{ token: string }>;
}

async function getTenantThemeColor(token: string): Promise<string | null> {
  try {
    await connectToDatabase();
    const interview = await InterviewModel.findOne({ token: token.trim() }).select(
      "tenantId",
    );
    if (!interview) return null;

    const tenant = await TenantModel.findById(interview.tenantId).select("themeColor");
    return tenant?.themeColor ?? null;
  } catch {
    return null;
  }
}

export default async function InterviewPage({ params }: InterviewPageProps) {
  const { token } = await params;
  const themeColor = await getTenantThemeColor(token);

  return (
    <InterviewThemeShell themeColor={themeColor}>
      <div
        aria-hidden
        className="interview-grid-fade pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-32 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl"
      />

      <header className="relative z-10 border-b border-border/50 bg-surface/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3 transition hover:opacity-80">
            <Image
              src="/brand/cus-tech-logo.png"
              alt="CUS Tech"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight text-foreground">
                CUS Recruit
              </p>
              <p className="text-xs text-foreground/45">Interview lobby</p>
            </div>
          </Link>

          <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-surface/80 px-3 py-1.5 text-xs text-foreground/55 sm:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/40 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            Secure video interview
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <ZoomInterviewLobby token={token} />
      </main>

      <footer className="relative z-10 border-t border-border/40 bg-surface/50 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-foreground/40 sm:flex-row sm:px-6 sm:text-left">
          <p>Powered by CUS Recruit · Zoom video interviews</p>
          <p>Join from Chrome, Edge, or Safari for the best experience.</p>
        </div>
      </footer>
    </InterviewThemeShell>
  );
}
