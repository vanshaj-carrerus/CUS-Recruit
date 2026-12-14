import type { Metadata } from "next";

import { ProductPage } from "@/components/home/product-page";

export const metadata: Metadata = {
  title: "Product | CUS Recruit",
  description:
    "Your entire hiring operation in one clear view. Manage jobs, candidates, and interviews while tracking your hiring pipeline in one place.",
};

export default function ProductRoute() {
  return <ProductPage />;
}
