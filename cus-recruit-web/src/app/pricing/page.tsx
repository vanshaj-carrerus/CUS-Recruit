import type { Metadata } from "next";

import { PricingPage } from "@/components/home/pricing-page";

export const metadata: Metadata = {
  title: "Pricing | CUS Tech",
  description:
    "Request a quote for CUS Tech — all-in-one recruitment software for companies that want to grow.",
};

export default function PricingRoute() {
  return <PricingPage />;
}
