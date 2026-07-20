import type { Metadata } from "next";

import { DemoPage } from "@/components/home/demo-page";

export const metadata: Metadata = {
  title: "Book a demo | CUS Tech",
  description:
    "Speak with our team to explore CUS Tech — AI-powered hiring for modern teams.",
};

export default function BookADemoRoute() {
  return <DemoPage />;
}
