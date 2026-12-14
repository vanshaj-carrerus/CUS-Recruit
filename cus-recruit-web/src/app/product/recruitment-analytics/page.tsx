import type { Metadata } from "next";

import { RecruitmentAnalyticsPage } from "@/components/home/recruitment-analytics-page";

export const metadata: Metadata = {
  title: "Recruitment Analytics | CUS Recruit",
  description:
    "Understand your hiring performance with data. Explore application trends, hiring stages and recruitment metrics in one place.",
};

export default function RecruitmentAnalyticsRoute() {
  return <RecruitmentAnalyticsPage />;
}
