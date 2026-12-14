import type { Metadata } from "next";

import { CandidateManagerPage } from "@/components/home/candidate-manager-page";

export const metadata: Metadata = {
  title: "Candidate Manager | CUS Recruit",
  description:
    "Keep candidate information organized and follow applications throughout your recruitment process. Review profiles and track hiring progress across every stage.",
};

export default function CandidateManagerRoute() {
  return <CandidateManagerPage />;
}
