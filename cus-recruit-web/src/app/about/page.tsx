import type { Metadata } from "next";

import { AboutUsPage } from "@/components/home/about-us-page";

export const metadata: Metadata = {
  title: "About Us | CUS Recruit",
  description:
    "Learn about CUS Recruit — the modern applicant tracking system engineered to help high-growth companies hire top talent without friction.",
};

export default function AboutRoute() {
  return <AboutUsPage />;
}
