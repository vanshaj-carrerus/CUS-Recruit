import type { Metadata } from "next";

import { DemoPage } from "@/components/home/demo-page";

export const metadata: Metadata = {
  title: "Book a demo | CUS Recruit",
  description:
    "Speak with our team to explore CUS Recruit — AI-powered hiring for modern teams.",
};

export default function BookADemoRoute() {
  return <DemoPage />;
}
