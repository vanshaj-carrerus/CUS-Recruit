import type { Metadata } from "next";

import { GetStartedPage } from "@/components/home/get-started-page";

export const metadata: Metadata = {
  title: "Get Started | CUS Tech Help",
  description: "Get ready to start using CUS Tech — onboarding, customization, and import guides.",
};

export default function GetStartedRoute() {
  return <GetStartedPage />;
}
