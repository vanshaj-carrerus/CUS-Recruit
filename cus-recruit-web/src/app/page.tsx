import type { Metadata } from "next";

import { LandingPage } from "@/components/home/landing/landing-page";

export const metadata: Metadata = {
  title: "CUS Recruit — Hire with precision. Grow without limits.",
  description:
    "CUS Recruit is the applicant tracking system that turns scattered spreadsheets, inboxes and agency threads into one measurable hiring pipeline — from branded career page to signed offer.",
};

export default function Home() {
  return <LandingPage />;
}
  