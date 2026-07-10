import Link from "next/link";

import { NotFoundContent } from "@/components/layouts/not-found-content";

export default function CareersNotFound() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-content-center rounded-lg bg-primary text-xs font-bold text-white">
              C
            </span>
            <span className="text-sm font-semibold text-foreground">CUS Recruit</span>
          </Link>
          <span className="text-xs font-medium text-foreground/45">Careers</span>
        </div>
      </header>

      <div className="gradient-mesh">
        <NotFoundContent
          eyebrow="Careers"
          title="Company or role not found"
          description="The career page or job listing you're looking for doesn't exist, or it may have been unpublished."
          homeHref="/"
          homeLabel="Back to homepage"
        />
      </div>
    </main>
  );
}
