import type { Metadata } from "next";

import { TalentAcquisitionPage } from "@/components/home/talent-acquisition-page";

export const metadata: Metadata = {
  title: "Talent Acquisition | CUS Recruit",
  description:
    "Find the right talent and build stronger teams. Simplify recruitment with structured job management, candidate tracking and a centralized hiring pipeline.",
};

export default function TalentAcquisitionRoute() {
  return <TalentAcquisitionPage />;
}
