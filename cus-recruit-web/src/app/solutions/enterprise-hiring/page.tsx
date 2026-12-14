import type { Metadata } from "next";

import { EnterpriseHiringPage } from "@/components/home/enterprise-hiring-page";

export const metadata: Metadata = {
  title: "Enterprise Hiring | CUS Recruit",
  description:
    "Bring more structure to enterprise hiring. Organize multiple job openings, candidate pipelines and recruitment activities through one coordinated platform.",
};

export default function EnterpriseHiringRoute() {
  return <EnterpriseHiringPage />;
}
