import type { Metadata } from "next";

import { HelpPage } from "@/components/home/help-page";

export const metadata: Metadata = {
  title: "Help Center | CUS Tech",
  description:
    "Explore CUS Tech with help from our team — search guides for jobs, career sites, AI, analytics, and more.",
};

export default function HelpRoute() {
  return <HelpPage />;
}
