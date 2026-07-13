import { Suspense } from "react";
import { AnalyticsHub } from "@/components/dashboard/analytics/analytics-hub";

export default function AnalyticsPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="flex min-h-[40vh] items-center justify-center">
            <p className="text-sm text-foreground/50">Loading analytics…</p>
          </div>
        }
      >
        <AnalyticsHub />
      </Suspense>
    </main>
  );
}
