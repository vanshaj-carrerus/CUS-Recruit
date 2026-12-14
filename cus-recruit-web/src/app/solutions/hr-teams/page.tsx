import type { Metadata } from "next";

import { HRTeamsPage } from "@/components/home/hr-teams-page";

export const metadata: Metadata = {
  title: "HR Teams | CUS Recruit",
  description:
    "Give your HR team a better way to manage hiring. Organize recruitment activities, manage candidate applications, and keep your hiring team aligned from one platform.",
};

export default function HRTeamsRoute() {
  return <HRTeamsPage />;
}
