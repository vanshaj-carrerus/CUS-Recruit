import { ZoomInterviewLobby } from "@/components/interview/zoom-interview-lobby";

interface InterviewPageProps {
  params: Promise<{ token: string }>;
}

export default async function InterviewPage({ params }: InterviewPageProps) {
  const { token } = await params;

  return (
    <div className="theme-tenant-admin min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60 bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 sm:px-6">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            CUS Recruit
          </span>
          <span className="mx-3 text-foreground/25">/</span>
          <span className="text-sm text-foreground/55">Interview</span>
        </div>
      </header>
      <ZoomInterviewLobby token={token} />
    </div>
  );
}
