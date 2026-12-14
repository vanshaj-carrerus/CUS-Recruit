import type { Metadata } from "next";

import { StartupPage } from "@/components/home/startup-page";

export const metadata: Metadata = {
  title: "Startup & Growing Businesses | CUS Recruit",
  description:
    "Build your team and scale your hiring. Create a structured recruitment process as your business grows, without unnecessary complexity.",
};

export default function StartupRoute() {
  return <StartupPage />;
}
