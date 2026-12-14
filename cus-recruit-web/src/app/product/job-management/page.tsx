import type { Metadata } from "next";

import { JobManagementPage } from "@/components/home/job-management-page";

export const metadata: Metadata = {
  title: "Job Management | CUS Recruit",
  description:
    "Create, publish and manage every job opening. Organize open roles, published jobs and drafts while keeping track of recruitment progress.",
};

export default function JobManagementRoute() {
  return <JobManagementPage />;
}
